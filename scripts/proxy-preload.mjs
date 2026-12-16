// OpenNext's populate-cache (when using remote R2/KV APIs) uses the
// Cloudflare SDK (node-fetch v2 with agentkeepalive), which ignores proxy env
// vars and undici's global dispatcher and fails behind this machine's
// TLS-intercepting egress ("Connection error", EPROTO). Patch https.request to
// route through the env proxy with a CONNECT tunnel instead. (Note: Wrangler
// itself uses undici.EnvHttpProxyAgent via https_proxy/HTTPS_PROXY directly.)
import https from 'node:https'
import net from 'node:net'
import tls from 'node:tls'

const proxyUrl = process.env.https_proxy || process.env.HTTPS_PROXY
if (proxyUrl) {
  const proxy = new URL(proxyUrl)
  const auth = proxy.username
    ? 'Proxy-Authorization: Basic ' +
      Buffer.from(
        decodeURIComponent(proxy.username) +
          ':' +
          decodeURIComponent(proxy.password),
      ).toString('base64') +
      '\r\n'
    : ''

  class ProxyAgent extends https.Agent {
    createConnection(options, callback) {
      const host = options.host || options.hostname
      const port = options.port || 443
      const socket = net.connect(
        Number(proxy.port) || 3128,
        proxy.hostname,
        () => {
          socket.write(
            `CONNECT ${host}:${port} HTTP/1.1\r\nHost: ${host}:${port}\r\n${auth}\r\n`,
          )
        },
      )
      let buf = Buffer.alloc(0)
      const onData = (chunk) => {
        buf = Buffer.concat([buf, chunk])
        const idx = buf.indexOf('\r\n\r\n')
        if (idx === -1) return
        socket.removeListener('data', onData)
        const head = buf.subarray(0, idx).toString()
        if (!/^HTTP\/1\.[01] 200/.test(head)) {
          socket.destroy()
          callback(new Error('proxy CONNECT failed: ' + head.split('\r\n')[0]))
          return
        }
        const rest = buf.subarray(idx + 4)
        if (rest.length) socket.unshift(rest)
        const secure = tls.connect(
          { socket, servername: host },
          () => callback(null, secure),
        )
        secure.on('error', callback)
      }
      socket.on('data', onData)
      socket.on('error', callback)
    }
  }

  const agent = new ProxyAgent({ keepAlive: false })
  const origRequest = https.request
  https.request = function (url, options, callback) {
    if (typeof options === 'function') {
      callback = options
      options = {}
    }
    if (url && typeof url === 'object' && !(url instanceof URL)) {
      options = url
      url = undefined
    }
    options = { ...(options || {}), agent }
    return url
      ? origRequest.call(this, url, options, callback)
      : origRequest.call(this, options, callback)
  }
}

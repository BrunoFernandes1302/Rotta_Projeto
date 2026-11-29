const jsonServer = require('json-server')
const path = require('path')
const server = jsonServer.create()
const router = jsonServer.router(path.join(__dirname, 'db/db.json'))
const middlewares = jsonServer.defaults({
  noCors: true,
  static: path.join(__dirname, 'public')
})

server.use(middlewares)
server.use(router)

if (require.main === module) {
  server.listen(3000, () => {
    console.log('JSON Server is running at http://localhost:3000')
  })
}

module.exports = server;

const express = require('express')
const helmet = require('helmet');
const cors = require('cors')

//getting route config
const userRoutes = require('./routes/userRoutes')
const foodRoutes = require('./routes/foodRoutes')
const trackRoutes = require('./routes/trackRoutes')

//creating server
const app = express()
app.set('trust proxy', 1);

//applying middleware and security to all routes
app.use(express.json())
app.use(helmet())
app.use(cors())

//routes
app.use("/api/users",userRoutes)
app.use("/api/tracks",trackRoutes)
app.use("/api/foods",foodRoutes)

module.exports = app;
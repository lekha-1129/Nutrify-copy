const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken')
const userModel = require('./Schemas/userSchema')
const foodModel = require('./Schemas/foodSchema')
const trackModel = require('./Schemas/trackSchema')
const helmet = require('helmet')
const limiter = require('express-rate-limit')
const cors = require('cors')
require('dotenv').config();

//Creating A server
const app = express()
app.use(express.json())
app.use(helmet())
app.use(cors())
const ratelimit = limiter.rateLimit({
    windowMs:5*60*1000,
    limit:5,
    message:"Please try after 5 min"
})
app.use("/login",ratelimit)
app.use("/register",ratelimit)
//Middleware
function middleware(req,res,next){
    let auth=req.headers.authorization;
    if(!auth){
        res.status(401).send({"message":"Unauthorized User"})
    }
    else{
        let token = auth.split(" ")[1]; 
        if(!token){
            res.send(401).send({"message":"Unauthorized User"})
        }
        else{
            jwt.verify(token,process.env.secret_key,(err,success)=>{
                if(success){
                    req.user = success;
                    console.log(success)
                    next()
                }
                else{
                    res.status(401).send({"message":"Invalid token"})
                }
            })
        }
    }
}

function AuthMiddleware(req, res, next) {
    if (req.user.role !== "admin") {
        res.status(401).send({ message: "Access denied. Admin only"});
    }
    else{
        next()
    }
}

//Register endpoints
app.post('/register', (req, res) => {
    let userCred = req.body;
    try {
        bcrypt.hash(userCred.password, 10, async (err, hpass) => {
            if (hpass) {
                userCred.password = hpass
                let data = await userModel.create(userCred)
                res.status(201).send({ "message": "User created" })
            }

        })

    }
    catch (err) {
        console.log(err);
    }
})
//Login endpoint
app.post("/login", async (req, res) => {
    let userCred = req.body;
    try {
        let data = await userModel.findOne({ email: userCred.email })
        if (!data) {
            res.send({ "message": "User not found" })
        }
        else {
            bcrypt.compare(userCred.password, data.password, (err, success) => {
                if (success) {
                    jwt.sign({id:data._id,role:data.role,email:data.email},process.env.secret_key, (err, token) => {
                        if (token) {
                            res.send({ "message": "User Login Success", "Token": token })
                        }
                        else {
                            res.send({ "message": "Token not generated" })
                        }
                    })
                }
                else {
                    res.send({ "message": "Incorrect password" })
                }
            })
        }
    }
    catch (err) {
        console.log(err)
    }
})

app.get('/foods',middleware, async (req, res) => {
    try {
        let data = await foodModel.find();
        res.send(data);
    }
    catch (err) {
        console.log(err);
    }
})

//Searching a specific food item
app.get('/foods/:name',middleware,async (req, res) => {
    let userFood = req.params.name
    try {
        let data = await foodModel.find({ name: { $regex: userFood, $options: 'i' } })
        if (!data) {
            res.status(404).send({ "message": "Food item not found" })
        }
        else {
            res.status(200).send(data)
        }
    }
    catch (err) {
        console.log(err)
        res.status(500).send({ "message": "Server failed to load" })
    }
})

//User Adding food data into track
app.post('/addfoodTrack',middleware, async (req, res) => {
    let userData = req.body;
    try {
        let data = await trackModel.create(userData);
        res.status(201).send({ "message": "Food Item Added to your track" })
    }
    catch (err) {
        console.log(err)
        res.status(500).send({ "message": "Server failed to load" })
    }
})

// Tracking the food eaten by a user
app.get('/mytrack/:id',middleware, async (req, res) => {
    let userData = req.params.id;
    try {
        let data = await trackModel.find({ userId: userData });
        if (!data) {
            return res.status(404).send({
                message: "No Track Found"
            });
        }
        res.status(200).send(data);
    }
    catch (err) {
        console.log(err);
        res.status(500).send({
            message: "Server failed to load"
        });
    }
});

//Getting track Data on a Specific date
app.get("/mytrack/:id/:date",middleware, async (req, res) => {
    let id = req.params.id;
    let userDate = new Date(req.params.date)
    let stringDate = userDate.getDate() + "/" + (userDate.getMonth() + 1) + "/" + userDate.getFullYear()
    try {
        let data = await trackModel.find({ userId: id, date: stringDate }).populate('userId').populate('foodId')
        res.send(data)
    }
    catch (err) {
        console.log(err)
        res.status(500).send({ "message": "Server failed to load" })
    }
})

//Users endpoint
app.get('/users',middleware,AuthMiddleware,async(req,res)=>{
    try{
        let data = await userModel.find()
        res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({"message":"Server Failed to Load"})
        console.log(err)
    }
})

app.post('/addnewfood',middleware,AuthMiddleware,async (req,res)=>{
    let userData = req.body;
    try{
        await foodModel.create(userData)
        res.status(201).send({"message":"Food item added"})
    }
    catch(err){
          console.log(err)
        res.status(500).send({ "message": "Server failed to load" })
    }
})

//Connecting to Database
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("Connected to Database"))
    .catch((err) => console.log(err))

//Assigning A Port Number
app.listen(process.env.port, () => {
    console.log('Server is running on port 3000');
})
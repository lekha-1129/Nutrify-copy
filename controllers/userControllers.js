const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken')
const userModel = require('../Schemas/userSchema')

const Register = (req, res) => {
    let userCred = req.body;
    try {
        bcrypt.hash(userCred.password, 10, async (err, hpass) => {
            if (hpass) {
                userCred.password = hpass
                let data = await userModel.create(userCred)
                res.status(201).send({ "message": "User created" })
            }
            else{
                console.log(err)
            }

        })

    }
    catch (err) {
        console.log(err);
    }
}

const Login = async (req, res) => {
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
}

const User = async(req,res)=>{
    try{
        let data = await userModel.find()
        res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({"message":"Server Failed to Load"})
        console.log(err)
    }
}

module.exports = {Login,Register}
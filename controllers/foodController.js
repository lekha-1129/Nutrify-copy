const foodModel = require('../Schemas/foodSchema');
const Foods = async (req, res) => {
    try {
        let data = await foodModel.find();
        res.send(data);
    }
    catch (err) {
        console.log(err);
    }
}

const Search = async (req, res) => {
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
}

const AddNewFood = async (req,res)=>{
    let userData = req.body;
    try{
        await foodModel.create(userData)
        res.status(201).send({"message":"Food item added"})
    }
    catch(err){
          console.log(err)
        res.status(500).send({ "message": "Server failed to load" })
    }
}

module.exports = {Foods,Search,AddNewFood};
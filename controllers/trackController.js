const trackModel = require('../Schemas/trackSchema')

const AddFoodTrack =  async (req, res) => {
    let userData = req.body;
    try {
        let data = await trackModel.create(userData);
        res.status(201).send({ "message": "Food Item Added to your track" })
    }
    catch (err) {
        console.log(err)
        res.status(500).send({ "message": "Server failed to load" })
    }
}

const TrackById = async (req, res) => {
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
}

const TrackByDate = async (req, res) => {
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
}

module.exports = {AddFoodTrack,TrackById,TrackByDate};
const express = require('express');
const router = express.Router()


const{AddFoodTrack,TrackById,TrackByDate} = require('../controllers/trackController')
const {middleware,adminMiddleware} = require('../middlewares/authMiddleware')

router.post('/addfoodTrack',middleware,AddFoodTrack)
router.get('/mytrack/:id',middleware,TrackById)
router.get('/mytrack/:id/:date',middleware,TrackByDate)

module.exports = router;
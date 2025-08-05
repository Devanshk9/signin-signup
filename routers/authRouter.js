const express = require('express')
const authController = require('../controllers/authController')
const { identifier } = require('../middlewares/identification')
const router = express.Router()

router.post('/signup', authController.signup)
router.post('/signin', authController.signin)
router.post('/signout', identifier,authController.signout)
router.patch('/send-verifcation-code',identifier, authController.sendVerificationCode)
router.patch('/verify-verifcation-code',identifier, authController.verifyVerificationCode)
router.patch('/changepassword',identifier, authController.changePassword)
// router.post('/signup', (req, res)=>{
    
// })
// router.post('/signup', (req, res)=>{
    
// })
module.exports = router;
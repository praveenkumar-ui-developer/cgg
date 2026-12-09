import { login, profile, register } from "../Controller/register.js"
import express from 'express'
import { verify } from "../middlewares/Veriry.js"
import { rolebase } from "../middlewares/rolebase.js"
let router=express.Router()
router.post('/admin',rolebase('admin'),register)
router.get('/home',rolebase('admin','student','staff'),login)
router.get('/profile',rabse('admin','student','staff'),verify,profile)
export default router

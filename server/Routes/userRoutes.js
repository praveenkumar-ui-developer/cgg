import express from 'express'
import { singleuser,deletebyid,newuser } from '../Controller/users.js'
import { upload } from '../middlewares/addfile.js'

let route=express.Router()

route.get('/',singleuser)
route.get('/userdelete',deletebyid)
route.post('/user',upload.single('image'),newuser)
export default route
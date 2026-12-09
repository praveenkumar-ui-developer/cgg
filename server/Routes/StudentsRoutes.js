import express from 'express'
import { createStudent} from '../Controller/Students.js'
import { upload } from '../middlewares/addfile.js'
let route=express.Router()

// route.get('/',getStudents)
route.post('/student',upload.single('image'),createStudent)

export default route
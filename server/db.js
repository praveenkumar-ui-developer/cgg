import mongoose from "mongoose";
export const connection=async()=>{
    try{
   await mongoose.connect('mongodb+srv://dummy:itAsIm6JiPJKDh6m@cluster0.mooicr0.mongodb.net/sample-mflix')
   
    console.log('connected  ')
    }
    catch(err){
        console.log(`something wen ${err}`)
    }
}

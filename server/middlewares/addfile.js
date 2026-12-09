import multer from "multer";
const storage=multer.memoryStorage({
    destination:(req,file,cb)=>{
        cb(null,"upload/")
    },
    filename:(req,file,cb)=>{
        cb(null,Date.now()+"_"+file.originalname)
    }
})

export const upload=multer({
    storage:storage,
    
    fileFilter:(req,file,cb)=>{
      let extension=['.jpeg','.png'] 
      let f_name=file.originalname
      let ext=f_name.slice(f_name.lastIndexOf('.'))
      
      if(extension.includes(ext)){
        cb('null',true)
      } 
      else{
        new error('not accepted')
      }
    }

})

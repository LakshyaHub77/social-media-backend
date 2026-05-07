import Loop from "../models/loop.model.js";
import User from "../models/user.model.js";
import uploadOnCloudinary from "../config/cloudinary.js";
import { getSocketId, io } from "../socket.js";
import Notification from "../models/notification.model.js";

export const uploadLoop=async(req,res)=>{
    try {
        
const {caption}=req.body

let media;
if(req.file){
    media=await uploadOnCloudinary(req.file.path)
}else{
    return res.status(400).json({message:"Media is required"})
}
const loop=await Loop.create({
    caption,
    media,

    author:req.userId
})


const user=await User.findById(req.userId)
user.loops.push(loop._id)
await user.save()

const populatedLoop=await Loop.findById(loop._id).populate("author","name userName profileImage")
return res.status(201).json(populatedLoop)
    } catch (error) {
        return res.status(500).json({message:`Loop upload err : ${error}`})
    }
}




export const like=async(req,res)=>{
    try {
        const loopId=req.params.loopId
        const loop=await Loop.findById(loopId)

        if(!loop){
            return res.status(400).json({message:"loop not found"})
        }

        
const alreadyLiked=loop.likes.some(id=>id.toString()==req.userId.toString())
if(alreadyLiked){
    loop.likes=loop.likes.filter(id=>id.toString()!=req.userId.toString())
}else{
    loop.likes.push(req.userId)
 if(loop.author._id!=req.userId){
        const notification=await Notification.create({
            sender:req.userId,
            receiver:loop.author._id,
            type:"like",
            post:loop._id,
            message:"liked your loop"
        })
     const populateNotifications=await Notification.findById(notification._id).populate("loop sender receiver")   
     const receiverSocketId=getSocketId(loop.author._id)
     if(receiverSocketId){
        io.to(receiverSocketId).emit("newNotification",populateNotifications)
     }
    }
}
await loop.save()
await loop.populate("author","name userName profileImage")

io.emit("likedLoop",{
    loopId:loop._id,
    likes:loop.likes
})


return res.status(200).json(loop)
    } catch (error) {
        return res.status(500).json({message:`loop like error ${error}`})
    }
}


export const comment=async(req,res)=>{
try {
    
const {message}=req.body

const loopId=req.params.loopId

const loop=await Loop.findById(loopId)

if(!loop){
    return res.status(400).json({message:"No loop found"})
}
loop.comments.push({
    author:req.userId,
    message
})
if(loop.author._id!=req.userId){
        const notification=await Notification.create({
            sender:req.userId,
            receiver:loop.author._id,
            type:"comment",
            post:loop._id,
            message:"commented on your loop"
        })
     const populateNotifications=await Notification.findById(notification._id).populate("sender receiver loop")   
     const receiverSocketId=getSocketId(loop.author._id)
     if(receiverSocketId){
        io.to(receiverSocketId).emit("newNotification",populateNotifications)
     }
    }


await loop.save() 
await loop.populate('author','name userName profileImage')
await loop.populate("comments.author")

io.emit("likedComment",{
    loopId:loop._id,
    comments:loop.comments
})

return res.status(200).json(loop)

}
 catch (error) 
{
    return res.status(500).json({message:`loop comment error ${error}`})
}



}

export const getAllLoops=async(req,res)=>{

try {
    
const loops=await Loop.find({}).populate("author","name profileImage userName ").sort({createdAt:-1}).populate("comments.author")
return res.status(200).json(loops)


} catch (error) {
        return res.status(500).json({message:`Get all loops for user error : ${error}`})

}



} 
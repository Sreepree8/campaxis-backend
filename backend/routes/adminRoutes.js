const router = require("express").Router()

const Student = require("../models/Student")
const Teacher = require("../models/Teacher")

router.put("/student/:id", async (req,res)=>{
try{
const updated = await Student.findByIdAndUpdate(req.params.id, req.body, {new:true})
res.json(updated)
}catch(err){
res.status(500).json({error:err.message})
}
})

router.delete("/student/:id", async (req,res)=>{
try{
await Student.findByIdAndDelete(req.params.id)
res.json({message:"Student deleted"})
}catch(err){
res.status(500).json({error:err.message})
}
})

router.put("/teacher/:id", async (req,res)=>{
try{
const updated = await Teacher.findByIdAndUpdate(req.params.id, req.body, {new:true})
res.json(updated)
}catch(err){
res.status(500).json({error:err.message})
}
})

router.delete("/teacher/:id", async (req,res)=>{
try{
await Teacher.findByIdAndDelete(req.params.id)
res.json({message:"Teacher deleted"})
}catch(err){
res.status(500).json({error:err.message})
}
})

module.exports = router

const router = require("express").Router()
const Student = require("../models/Student")
const Teacher = require("../models/Teacher")

router.put("/approve/student/:id", async (req,res)=>{

await Student.findByIdAndUpdate(req.params.id,{
status:"approved"
})

res.json({success:true})

})
router.delete("/reject/student/:id", async (req,res)=>{

await Student.findByIdAndDelete(req.params.id)

res.json({success:true})

})
router.put("/approve/teacher/:id", async (req,res)=>{

await Teacher.findByIdAndUpdate(req.params.id,{
status:"approved"
})

res.json({success:true})

})
router.delete("/reject/teacher/:id", async (req,res)=>{

await Teacher.findByIdAndDelete(req.params.id)

res.json({success:true})

})

module.exports = router

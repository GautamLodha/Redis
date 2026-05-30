import express from 'express'
import Redis from 'ioredis'

const app = express()
app.use(express.json())
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379')

function getKey(phoneNumber){
    return `OTP ${phoneNumber}`
}

function getOTP(){
    return Math.floor(Math.random()*9999);
}
app.post('/otp',async(req,res)=>{
    const {number} = req.body
    const otp = getOTP()
    await redis.set(getKey(number),otp,'EX',30)
    res.json({key : getKey(number),otp : otp})
})

app.post('/otp/verify',async(req,res)=>{
    const {number,otp} = req.body
    const savedOTP = await redis.get(getKey(number))
    if(!savedOTP){
        return res.json({message : "otp expired"})
    }
    if(savedOTP !== otp){
        return res.json({message : "invalid otp"})
    }
    await redis.del(getKey(number))
    res.json({message : "verified successfully"})
})
app.get('/otp/ttl',async(req,res)=>{
    const {number} = req.body
    const ttl = await redis.ttl(getKey(number))
    res.json({ttl : ttl})
})

app.listen(3000,()=>{
    console.log("server running on 3000");
})

const express = require('express');
const helmet = require('helmet')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const mongoose = require('mongoose')
const authRouter = require('./routers/authRouter')

mongoose.connect(process.env.MONGO_URI).then( ()=>{
    console.log("MONGO CONNECTED")
}).catch((err) =>{
    console.log(err);
})


const app = express();

app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({extended:true}));

app.use('/api/auth',authRouter);

app.get('/', (req, res) => {
    res.json({message:"Hello from the server"});
});

app.listen(process.env.PORT, ()=>{
    console.log("listening...");
});
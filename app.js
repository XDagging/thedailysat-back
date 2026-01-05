require('dotenv').config()
const { ScanCommand, PutCommand, DeleteCommand, GetCommand, UpdateCommand } = require("@aws-sdk/lib-dynamodb")
const { v4: uuidv4 } = require('uuid');
const md5 = require('md5');

const Cryptr = require('cryptr');

const cmod = new Cryptr(process.env.ENCRYPTKEY);

const express = require("express");
const bodyParser = require("body-parser")
const documentClient = require("./dynamodbClient")
const fs = require("fs")
const nodemailer = require("nodemailer")
const app = express()
const cors = require('cors')

const serverless = require("serverless-http")



const TABLENAME = "freesat"



app.use(bodyParser.json());



// Local Cors
// app.use(cors({
//     origin: "http://localhost:3000",
//     methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
//     credentials: true
// }));





// Production Cors
app.use(cors({
    origin: "http://thedailysat.com",
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    credentials: true
}));







  



async function getAllEmails() {
    const response = await documentClient.send(new ScanCommand({
        TableName: TABLENAME
    }))
    console.log(response.Items)
}

async function addEmail(email) {
    const response = await documentClient.send(new PutCommand({
        TableName: TABLENAME,
        Item: email
    }))
    // console.log(response)

}
async function unsubscribeEmail(id) {
    const response = await documentClient.send(new DeleteCommand({
        TableName: TABLENAME,
        Key: {
            uuid: id
        }
    }))
    console.log(response)
}

async function locateUser(email) {
    const response = await documentClient.send(new GetCommand({
        TableName: TABLENAME,
        Key: {
            uuid: email
        }
    }))
    console.log(response.Item)
}



function getQuestion(type) {
    return new Promise((resolve) => {




        console.log("get question called")

        const myHeaders = new Headers();
    myHeaders.append("accept", "application/json");
    myHeaders.append("accept-language", "en-US,en;q=0.9");
    myHeaders.append("content-type", "application/json");
    myHeaders.append("origin", "https://satsuitequestionbank.collegeboard.org");
    myHeaders.append("priority", "u=1, i");
    myHeaders.append("referer", "https://satsuitequestionbank.collegeboard.org/");
    myHeaders.append("sec-ch-ua", "\"Google Chrome\";v=\"129\", \"Not=A?Brand\";v=\"8\", \"Chromium\";v=\"129\"");
        myHeaders.append("sec-ch-ua-mobile", "?0");
myHeaders.append("sec-ch-ua-platform", "\"Windows\"");
myHeaders.append("sec-fetch-dest", "empty");
myHeaders.append("sec-fetch-mode", "cors");
myHeaders.append("sec-fetch-site", "same-site");
myHeaders.append("user-agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36");
const raw = JSON.stringify({
  "asmtEventId": 99,
  "test": 1,
  "domain": "INI,CAS,EOI,SEC"
});

const requestOptions = {
  method: "POST",
  headers: myHeaders,
  body: raw,
  redirect: "follow"
};

fetch("https://qbank-api.collegeboard.org/msreportingquestionbank-prod/questionbank/digital/get-questions", requestOptions)
  .then(async (response) => {
    try {
        const jsonResponse = JSON.parse(await response.text())




        const randomQuestion = jsonResponse[Math.floor(Math.random()*jsonResponse.length)]





        const myHeaders = new Headers();
        myHeaders.append("accept", "application/json");
        myHeaders.append("accept-language", "en-US,en;q=0.9");
        myHeaders.append("content-type", "application/json");
        myHeaders.append("origin", "https://satsuitequestionbank.collegeboard.org");
        myHeaders.append("priority", "u=1, i");
        myHeaders.append("referer", "https://satsuitequestionbank.collegeboard.org/");
        myHeaders.append("sec-ch-ua", "\"Google Chrome\";v=\"129\", \"Not=A?Brand\";v=\"8\", \"Chromium\";v=\"129\"");
        myHeaders.append("sec-ch-ua-mobile", "?0");
        myHeaders.append("sec-ch-ua-platform", "\"Windows\"");
        myHeaders.append("sec-fetch-dest", "empty");
        myHeaders.append("sec-fetch-mode", "cors");
        myHeaders.append("sec-fetch-site", "same-site");
        myHeaders.append("user-agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36");
        // console.log(randomQuestion)
        const raw = JSON.stringify({
            "external_id": randomQuestion.external_id
        });

        const requestOptions = {
  method: "POST",
  headers: myHeaders,   
  body: raw,
  redirect: "follow"
};

    fetch("https://qbank-api.collegeboard.org/msreportingquestionbank-prod/questionbank/digital/get-question", requestOptions)
    .then(async (response) => {
        const jsonQuestion = JSON.parse(await response.text())
        console.log(jsonQuestion)
        resolve(jsonQuestion)

})
  .catch((error) => console.error(error));      
    } catch(e) {
        console.log(e)
    }
    
    
    
    // console.log(await response.text())



})
  .catch((error) => console.error(error));






















    })

    



}



app.get("/", (req,res) => {
    res.status(200).send("type")
})


app.post("/addUser", async (req,res) => {


    try {
        const email = req.body.email

        console.log(email)

        if ((email.length === 0) || (email.split("@").length !== 2) || (email.indexOf(".") === -1)) {
            res.status(400).send(JSON.stringify({
                code: "err", 
                message: "invalid request"
            }))
        } else {
            // valid request.
            console.log("right before the first get command")
            console.log(md5(email))
            documentClient.send(new GetCommand({
                TableName: TABLENAME,
                Key: {
                    emailHash: md5(email).toString(),
                }
            })).then(async(response) => {
                if (response.Item) {
                    console.log(response.Item)
                    res.status(200).send(JSON.stringify({
                        code: "err",
                        message: "invalid request"
                    }))
                    return
                } else {

                    console.log("reached 2nd query")
                    documentClient.send(new PutCommand({
                        TableName: TABLENAME,
                        Item: {
                            emailHash: md5(email),
                            uuid: uuidv4(),
                            email: cmod.encrypt(email),
                            isActive: true,
                            
                        }
                    })).then((response) => {
                        res.status(200).send(JSON.stringify({
                            code: "ok",
                            message: "success"
                        }))

                    })
                    



                }
            })


        }
    } catch(e) {
        console.log(e)

    }
    
})


app.get("/deleteUser/:id", async (req,res) => {
    

    try {
        const id = req.params.id
        

        if (id.length > 0) {


            documentClient.send(new UpdateCommand({
                TableName: TABLENAME,
                Key: {
                    emailHash: id
                },
                UpdateExpression: "SET isActive = :isActive",
                ExpressionAttributeValues: {
                    ":isActive": false  // You need to define this value
                }
            })).then((response) => {
                res.status(200).send(JSON.stringify({
                    code: "ok",
                    message: "success"
                }))
            })


            
        } else {
            
        }

    } catch(e) {
        console.log(e);
    }
})




async function sendAllEmails() {

    const transporter = await nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
          user: process.env.EMAIL,
          pass: process.env.EMAILPASSWORD
        }
      });


    await documentClient.send(new ScanCommand({
        TableName: TABLENAME,
    })).then(async(response) => {
        response.Items.map((item) => {
            console.log(cmod.decrypt(item.email));
        })
        console.log(response.Items);
        // console.log("some data",response);
        // if (response.Items.length > 0) {
        //     await getQuestion().then(async (jsonQuestion) => {
        //         console.log("got thru", jsonQuestion);
        //         console.log(response.Items.length);
        //         for (i=0; i<response.Items.length;) {
        //             console.log("entered the forloop")
        //             // some component to add to i
        //             const listOfPeople = [];
               
        //             let interval =0;
        //             if (response.Items.length-i<20) {
        //                 interval=response.Items.length-i;
        //                 console.log("chose interval length")
        //             } else {
        //                 interval=19;
        //             }
        //             for (k=i; k<interval+i; k++) {
        //                     if (response.Items[k].isActive) {
        //                             console.log('added someone to listOfPeople')
        //                             listOfPeople.push(cmod.decrypt(response.Items[k].email));
        //                     } else {
        //                         console.log("the person isn't active")
        //                     }
        //             }
        //             i+=interval;
        //             console.log("i value",i);
                    

        //             console.log("these are the people", listOfPeople);
        //             if (listOfPeople.length !== 0) {
        //                 await transporter.sendMail({
        //                     from: process.env.EMAIL,
        //                     to: 'tinderwj@gmail.com',
        //                     bcc: listOfPeople,
        //                     subject: "Daily Sat Question 😊",
        //                     html: `<!DOCTYPE html>
        //     <html lang="en">
        //     <head>
        //         <meta charset="UTF-8">
        //         <meta name="viewport" content="width=device-width, initial-scale=1.0">
        //         <title>Simple Newsfeed Email</title>
        //         <style>
        //             /* Basic Reset */
        //             body, table, td, p, a, li, blockquote {
        //                 -webkit-text-size-adjust: 100%;
        //                 -ms-text-size-adjust: 100%;
        //             }
        //             body {
        //                 margin: 0;
        //                 padding: 0;
        //                 background-color: #f5f5f5;
        //                 font-family: Arial, sans-serif;
        //             }
        //             table {
        //                 border-spacing: 0;
        //                 width: 100%;
        //                 max-width: 600px;
        //                 margin: 0 auto;
        //                 background-color: #ffffff;
        //                 border-radius: 8px;
        //                 overflow: hidden;
        //             }
        //             img {
        //                 display: block;
        //                 max-width: 100%;
        //                 height: auto;
        //             }
        //             h2 {
        //                 font-size: 24px;
        //                 margin: 0;
        //                 padding: 15px;
        //                 color: #333333;
        //             }
        //             p {
        //                 font-size: 16px;
        //                 color: #666666;
        //                 line-height: 1.6;
        //                 margin: 0;
        //                 padding: 15px;
        //             }
            
        //             .bold {
        //                     font-weight: bold;
        //             }
        //             a {
        //                 color: #1a73e8;
        //                 text-decoration: none;
        //             }
        //             .button {
        //                 display: inline-block;
        //                 padding: 10px 20px;
        //                 margin: 15px;
        //                 background-color: #1a73e8;
        //                 color: #ffffff;
        //                 border-radius: 5px;
        //                 text-align: center;
        //                 font-weight: bold;
        //             }
        //             /* Section Styling */
        //             .section {
        //                 border-bottom: 1px solid #eeeeee;
        //             }
        //             .section:last-child {
        //                 border-bottom: none;
        //             }
        //             /* Responsive Styles */
        //             @media (max-width: 600px) {
        //                 h2 {
        //                     font-size: 20px;
        //                 }
        //                 p {
        //                     font-size: 14px;
        //                 }
        //                 .button {
        //                     padding: 8px 16px;
        //                 }
        //             }
            
        //             .choice {
        //                 display: flex;
        //                 flex-direction: row;
        //                 gap: 2rem;
            
        //             }
        //         </style>
        //     </head>
        //     <body>
        //         <table role="presentation">
        //             <!-- Header -->
        //             <tr>
        //                 <td style="padding: 20px; background-color: #1a73e8; color: #ffffff; text-align: center;">
        //                     <h1 style="margin: 0; font-size: 28px;">Daily SAT Question</h1>
        //                 </td>
        //             </tr>
                    
        //             <!-- Content Section 1 -->
        //             <tr class="section">
        //                 <td>
        //                     <h2>Sat Question:</h2>
        //                     ${jsonQuestion.stimulus}
        //                     ${jsonQuestion.stem}
            
        //                     <div class="bold">
        //                         <p class="choice">A) ${jsonQuestion.answerOptions[0].content.split(">")[1].split("<")[0]}</p>
                                
        //                         <p class="choice">B) ${jsonQuestion.answerOptions[1].content.split(">")[1].split("<")[0]}</p>
        //                         <p class="choice">C) ${jsonQuestion.answerOptions[2].content.split(">")[1].split("<")[0]}</p>
        //                         <p class="choice">D) ${jsonQuestion.answerOptions[3].content.split(">")[1].split("<")[0]}</p>
        //                     </div>
                            
        //                 </td>
        //             </tr>
                    
        //             <!-- Content Section 2 -->
        //             <tr class="section">
        //                 <td>
        //                     <h2>Study help</h2>
        //                     <p>Did this Question trouble you?</p>
        //                     <a href="#" class="button">Explore Now</a>
        //                 </td>
        //             </tr>
                    
        //             <!-- Content Section 3 -->
        //             <tr class="section">
        //                 <td>
        //                     <h2>Answer is ${jsonQuestion.correct_answer[0]}</h2>
        //                     <p>${jsonQuestion.rationale}</p>
        //                 </td>
        //             </tr>
                    
        //             <!-- Footer -->
        //             <tr>
        //                 <td style="padding: 20px; text-align: center; background-color: #f5f5f5; color: #999999; font-size: 12px;">
        //                     <p>&copy; 2024 freesattools.com | <a href="#">Unsubscribe</a></p>
        //                 </td>
        //             </tr>
        //         </table>
        //     </body>
        //     </html>
            
            
                            
                            
        //                         `
        //                 }).then(() => {
        //                     console.log("emails were sent")
        //                 }).catch((err) => {
        //                     console.log(err);
        //                 }) 
    

        //             } else {
        //                 console.log("empty list so cant send mail")
        //             }
                    
                    



        //         }

        //         console.log("All emails sent");
        //         return
                

        //     })
           
            
            







        // } else {
        //     console.log(response)
        //     return;
        // }
    })

}



sendAllEmails();

exports.handler = async (event) => {

    await sendAllEmails().then(() => {
        const response = {
            statusCode: 200,
            body: JSON.stringify('Hello from Lambda!'),
          };
          return response;
    })
  };


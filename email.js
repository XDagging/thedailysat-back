require('dotenv').config()
const { ScanCommand, PutCommand, DeleteCommand, GetCommand, UpdateCommand } = require("@aws-sdk/lib-dynamodb")
const { v4: uuidv4 } = require('uuid');
const md5 = require('md5');
const AWS = require("aws-sdk")
const Cryptr = require('cryptr');

const cmod = new Cryptr(process.env.ENCRYPTKEY);

const documentClient = require("./dynamodbClient")
const fs = require("fs")
const nodemailer = require("nodemailer")



const TABLENAME = "freesat"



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
        // console.log(jsonQuestion)
        resolve(jsonQuestion);

})
  .catch((error) => console.error(error));      
    } catch(e) {
        console.log(e)
    }


})
  .catch((error) => console.error(error));

    })

    



}




  
async function sendAllEmails() {
    const REGION = "us-east-1"

    
    AWS.config.update({
        accessKeyId: process.env.EMAIL_ACCESS_KEY,
        secretAccessKey: process.env.EMAILSECRETKEY,
        region: REGION
    })


    console.log(process.env.EMAIL_ACCESS_KEY)

    console.log(process.env.EMAILSECRETKEY)

    const transporter = nodemailer.createTransport({
        SES: new AWS.SES({ region: REGION })
    })


                        //    const html = `<!DOCTYPE html>
                        // <html lang="en">
                        // <head>
                        //     <meta charset="UTF-8">
                        //     <meta name="viewport" content="width=device-width, initial-scale=1.0">
                        //     <title>Simple Newsfeed Email</title>
                        //     <style>
                        //         /* Basic Reset */
                        //         body, table, td, p, a, li, blockquote {
                        //             -webkit-text-size-adjust: 100%;
                        //             -ms-text-size-adjust: 100%;
                        //         }
                        //         body {
                        //             margin: 0;
                        //             padding: 0;
                        //             background-color: #f5f5f5;
                        //             font-family: Arial, sans-serif;
                        //         }
                        //         table {
                        //             border-spacing: 0;
                        //             width: 100%;
                        //             max-width: 600px;
                        //             margin: 0 auto;
                        //             background-color: #ffffff;
                        //             border-radius: 8px;
                        //             overflow: hidden;
                        //         }
                        //         img {
                        //             display: block;
                        //             max-width: 100%;
                        //             height: auto;
                        //         }
                        //         h2 {
                        //             font-size: 24px;
                        //             margin: 0;
                        //             padding: 15px;
                        //             color: #333333;
                        //         }
                        //         p {
                        //             font-size: 16px;
                        //             color: #666666;
                        //             line-height: 1.6;
                        //             margin: 0;
                        //             padding: 15px;
                        //         }
                        
                        //         .bold {
                        //                 font-weight: bold;
                        //         }
                        //         a {
                        //             color: #1a73e8;
                        //             text-decoration: none;
                        //         }
                        //         .button {
                        //             display: inline-block;
                        //             padding: 10px 20px;
                        //             margin: 15px;
                        //             background-color: #1a73e8;
                        //             color: #ffffff;
                        //             border-radius: 5px;
                        //             text-align: center;
                        //             font-weight: bold;
                        //         }
                        //         /* Section Styling */
                        //         .section {
                        //             border-bottom: 1px solid #eeeeee;
                        //         }
                        //         .section:last-child {
                        //             border-bottom: none;
                        //         }
                        //         /* Responsive Styles */
                        //         @media (max-width: 600px) {
                        //             h2 {
                        //                 font-size: 20px;
                        //             }
                        //             p {
                        //                 font-size: 14px;
                        //             }
                        //             .button {
                        //                 padding: 8px 16px;
                        //             }
                        //         }
                        
                        //         .choice {
                        //             display: flex;
                        //             flex-direction: row;
                        //             gap: 2rem;
                        
                        //         }
                        //     </style>
                        // </head>
                        // <body>
                        //     <table role="presentation">
                        //         <!-- Header -->
                        //         <tr>
                        //             <td style="padding: 20px; background-color: #1a73e8; color: #ffffff; text-align: center;">
                        //                 <h1 style="margin: 0; font-size: 28px;">Daily SAT Question</h1>
                        //             </td>
                        //         </tr>
                                
                        //         <!-- Content Section 1 -->
                        //         <tr class="section">
                        //             <td>
                        //                 <h2>Sat Question:</h2>
                        //                 ${jsonQuestion.stimulus}
                        //                 ${jsonQuestion.stem}
                        
                        //                 <div class="bold">
                        //                     <p class="choice">A) ${jsonQuestion.answerOptions[0].content.split(">")[1].split("<")[0]}</p>
                                            
                        //                     <p class="choice">B) ${jsonQuestion.answerOptions[1].content.split(">")[1].split("<")[0]}</p>
                        //                     <p class="choice">C) ${jsonQuestion.answerOptions[2].content.split(">")[1].split("<")[0]}</p>
                        //                     <p class="choice">D) ${jsonQuestion.answerOptions[3].content.split(">")[1].split("<")[0]}</p>
                        //                 </div>
                                        
                        //             </td>
                        //         </tr>
                                
                        //         <!-- Content Section 2 -->
                        //         <tr class="section">
                        //             <td>
                        //                 <h2>Study help</h2>
                        //                 <p>Did this Question trouble you?</p>
                        //                 <a href="#" class="button">Explore Now</a>
                        //             </td>
                        //         </tr>
                                
                        //         <!-- Content Section 3 -->
                        //         <tr class="section">
                        //             <td>
                        //                 <h2>Answer is ${jsonQuestion.correct_answer[0]}</h2>
                        //                 <p>${jsonQuestion.rationale}</p>
                        //             </td>
                        //         </tr>
                                
                        //         <!-- Footer -->
                        //         <tr>
                        //             <td style="padding: 20px; text-align: center; background-color: #f5f5f5; color: #999999; font-size: 12px;">
                        //                 <p>&copy; 2024 freesattools.com | <a href="https://api.thedailysat.com/deleteUser?id=${encodedEmail}">Unsubscribe</a></p>
                        //             </td>
                        //         </tr>
                        //     </table>
                        // </body>
                        // </html>`
      async function deliverMail(to, from, subject, html) {
          console.log("html was called")
          const response = await transporter.sendMail({
            from: from, 
            to: to,
            subject: subject,
            html: html,
          })
          console.log(response)
          return response
      }


    //   deliverMail("maracuchoamericano@gmail.com", "sat@sniphomes.com", "asd", "asdasd")






    await documentClient.send(new ScanCommand({
        TableName: TABLENAME,
    })).then(async(response) => {
        // console.log("some data",response);
        if (response.Items.length > 0) {
            await getQuestion().then(async (jsonQuestion) => {
                console.log("got thru", jsonQuestion);
                console.log(response.Items.length);
                for (let i=0; i<response.Items.length;i++) {
                    try {
                        const encodedEmail = encodeURIComponent(response.Items[i].emailHash);

                    if (response.Items[i].isActive) {

                        const html = `<!DOCTYPE html>
                        <html lang="en">
                        <head>
                            <meta charset="UTF-8">
                            <meta name="viewport" content="width=device-width, initial-scale=1.0">
                            <title>Simple Newsfeed Email</title>
                            <style>
                                /* Basic Reset */
                                body, table, td, p, a, li, blockquote {
                                    -webkit-text-size-adjust: 100%;
                                    -ms-text-size-adjust: 100%;
                                }
                                body {
                                    margin: 0;
                                    padding: 0;
                                    background-color: #f5f5f5;
                                    font-family: Arial, sans-serif;
                                }
                                table {
                                    border-spacing: 0;
                                    width: 100%;
                                    max-width: 600px;
                                    margin: 0 auto;
                                    background-color: #ffffff;
                                    border-radius: 8px;
                                    overflow: hidden;
                                }
                                img {
                                    display: block;
                                    max-width: 100%;
                                    height: auto;
                                }
                                h2 {
                                    font-size: 24px;
                                    margin: 0;
                                    padding: 15px;
                                    color: #333333;
                                }
                                p {
                                    font-size: 16px;
                                    color: #666666;
                                    line-height: 1.6;
                                    margin: 0;
                                    padding: 15px;
                                }
                        
                                .bold {
                                        font-weight: bold;
                                }
                                a {
                                    color: #1a73e8;
                                    text-decoration: none;
                                }
                                .button {
                                    display: inline-block;
                                    padding: 10px 20px;
                                    margin: 15px;
                                    background-color: #1a73e8;
                                    color: #ffffff;
                                    border-radius: 5px;
                                    text-align: center;
                                    font-weight: bold;
                                }
                                /* Section Styling */
                                .section {
                                    border-bottom: 1px solid #eeeeee;
                                }
                                .section:last-child {
                                    border-bottom: none;
                                }
                                /* Responsive Styles */
                                @media (max-width: 600px) {
                                    h2 {
                                        font-size: 20px;
                                    }
                                    p {
                                        font-size: 14px;
                                    }
                                    .button {
                                        padding: 8px 16px;
                                    }
                                }
                        
                                .choice {
                                    display: flex;
                                    flex-direction: row;
                                    gap: 2rem;
                        
                                }
                            </style>
                        </head>
                        <body>
                            <table role="presentation">
                                <!-- Header -->
                                <tr>
                                    <td style="padding: 20px; background-color: #1a73e8; color: #ffffff; text-align: center;">
                                        <h1 style="margin: 0; font-size: 28px;">Daily SAT Question</h1>
                                    </td>
                                </tr>
                                
                                <!-- Content Section 1 -->
                                <tr class="section">
                                    <td>
                                        <h2>Sat Question:</h2>
                                        ${jsonQuestion.stimulus}
                                        ${jsonQuestion.stem}
                        
                                        <div class="bold">
                                            <p class="choice">A) ${jsonQuestion.answerOptions[0].content.split(">")[1].split("<")[0]}</p>
                                            
                                            <p class="choice">B) ${jsonQuestion.answerOptions[1].content.split(">")[1].split("<")[0]}</p>
                                            <p class="choice">C) ${jsonQuestion.answerOptions[2].content.split(">")[1].split("<")[0]}</p>
                                            <p class="choice">D) ${jsonQuestion.answerOptions[3].content.split(">")[1].split("<")[0]}</p>
                                        </div>
                                        
                                    </td>
                                </tr>
                                
                                <!-- Content Section 2 -->
                                <tr class="section">
                                    <td>
                                        <h2>Study help</h2>
                                        <p>Did this Question trouble you?</p>
                                        <a href="#" class="button">Explore Now</a>
                                    </td>
                                </tr>
                                
                                <!-- Content Section 3 -->
                                <tr class="section">
                                    <td>
                                        <h2>Answer is ${jsonQuestion.correct_answer[0]}</h2>
                                        <p>${jsonQuestion.rationale}</p>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="padding: 20px; text-align: center; background-color: #f5f5f5; color: #999999; font-size: 12px;">
                                        <p>&copy; 2024 freesattools.com | <a href="https://api.thedailysat.com/deleteUser?id=${encodedEmail}">Unsubscribe</a></p>
                                    </td>
                                </tr>
                            </table>
                        </body>
                        </html>`

                        await deliverMail(cmod.decrypt(response.Items[i].email), "sat@sniphomes.com", "Daily Sat Question 😊", html);
                        // deliverMail("sat@sniphomes.com", cmod.decrypt(response.Items[i].email), "Daily Sat Question 😊", html)



                        // await transporter.sendMail({
                        //     from: process.env.EMAIL,
                        //     to: cmod.decrypt(response.Items[i].email),
                        //     subject: "Daily Sat Question 😊",
                        //     html: html
                        // }).then(() => {
                        //     console.log("emails were sent")
                        // }).catch((err) => {
                        //     console.log(err);
                        // }) 
    

                    }

                    } catch(e) {
                        console.log("Remove this guy", response.Items[i].emailHash)
                    }
                    
                   
                }
               
                console.log("All emails sent");
                return
            })

        } else {
            console.log(response)
            return;
        }
    })

}




exports.handler = async (event) => {

    await sendAllEmails().then(() => {
        const response = {
            statusCode: 200,
            body: JSON.stringify('Hello from Lambda!'),
          };
          return response;
    }).catch(() => {
        console.log('something occured');
    })
  };















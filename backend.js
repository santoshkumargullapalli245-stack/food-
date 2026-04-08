const fs = require('fs');
const front = fs.readFileSync('new.html','utf-8');
const http = require('http');
const san = JSON.parse(fs.readFileSync('san.json','utf-8'));
const p = fs.readFileSync('page.html','utf-8');
const url = require('url');
const hi = fs.readFileSync('offer.html','utf-8');
const pathmodule = require('path');
const view = fs.readFileSync('view.html','utf-8');
const sucess = fs.readFileSync('success.html','utf-8')
const pay = fs.readFileSync('pay.html','utf-8');

function replacehtml(template,data){
    let output = template.replace(/{{%Name%}}/g,data.name);
        output = output.replace(/{{%password%}}/g,data.password);

    return output;
}

const server = http.createServer((req,res)=>{
    const myurl = new URL(req.url,`http://${req.headers.host}`);
    const path = myurl.pathname; 

    console.log(path)
    if(path === '/' || path === '/home'){
        res.writeHead(200,{
            'Content-Type' : 'text/html'
        });
        res.end(front);
     } else if(path === '/login' && req.method === 'POST'){
            /*const name = myurl.searchParams.get('name');
            const password = myurl.searchParams.get('password')

            const user = san.find(u => u.name === name && u.password === password);
                let pr = san.map((pro)=>{
                return replacehtml(p,pro);
            });
            if(user){
                let output = replacehtml(p,user);
                res.writeHead(200,{
                    'Content-Type' : 'text/html'
                })
                res.end(output);*/
                let body = '';

                req.on('data',chunk=>{
                    body += chunk;
                });

                req.on('end',()=>{
                    console.log('Raw body:',body);
                
                const params = new URLSearchParams(body);

                const data = {
                    name:params.get('name'),
                    password:params.get('password')
                }

                let login = [];
                try{
                    login = JSON.parse(fs.readFileSync('san.json','utf-8'));
                } catch(err){
                    login = [];
                }

                login.push(data);

                fs.writeFileSync('san.json',JSON.stringify(login,null,2));

                let output = replacehtml(p,data);
                res.end(output);
            });
            } else if(path.startsWith('/images/')){
                const filepath = pathmodule.join(__dirname,'.' + path)

                fs.readFile(filepath,(err,data)=>{
                    if(err){
                        res.writeHead(404);
                        res.end('Images not found');
                        return;
                    } 

                    if(path.endsWith('.jpg') || path.endsWith('.jpeg')){
                        res.writeHead(200,{
                            'Content-Type' : 'image/jpeg'
                        });
                    }else if(path.endsWith('.png')){
                        res.writeHead(200,{
                            'Content-Type' : 'image/png'
                        });
                    } else {
                      res.writeHead(200);
                    } res.end(data);
                });

            } else if(path === '/view' || path === '/view.html'){
                res.writeHead(200,{
                    'Content-Type' : 'text/html'
                })
                res.end(view)
            } else if(path === '/pay.html'){
                 res.writeHead(200,{
                    'Content-Type' : 'text/html'
                });
                res.end(pay);
            } else if(path === '/payment' && req.method === 'POST'){
                let body = '';

                req.on('data',chunk=>{
                    body += chunk;
                });
                req.on('end',()=>{
                    console.log('Raw body:',body);
                    const params = new URLSearchParams(body);

                    const data = {
                            FN: params.get('FN'),
                            LN: params.get('LN'),
                            credit: params.get('credit'),
                            city: params.get('city'),
                            phone: params.get('phone')
                    }

                    console.log('Parsed Data:', data);
                    let details = [];

                    try{
                        details = JSON.parse(fs.readFileSync('details.json','utf-8'));
                    } catch(err){
                        details = [];
                    }

                    details.push(data);

                    fs.writeFileSync('details.json',JSON.stringify(details,null,2));
                    
                    const maskedCard = "**** **** **** " + data.credit.slice(-4);

                    let output = sucess.replace('{{%Name%}}',data.FN + ' ' + data.LN)
                                    .replace('{{city}}', data.city)
                                    .replace('{{phone}}', data.phone)
                                    .replace('{{card}}', maskedCard);

                    res.writeHead(200,{
                        'Content-Type' : 'text/html'
                    });

                    res.end(output);
                    });
                    } else {
                        res.writeHead(404,{
                            'Content-Type' : 'text/html'
                        });
                        res.end(hi);
                    }
                    });

    server.listen(8000,'127.0.0.1',()=>{
        console.log('starts');
    })
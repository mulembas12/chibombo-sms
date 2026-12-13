const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.get('/', (req,res)=>res.send('Chibombo Day SMS Backend Running'));
app.post('/send-sms', async (req,res)=>{
  try{
    const { to, message } = req.body;
    const username = process.env.AT_USERNAME;
    const apikey = process.env.AT_APIKEY;
    const from = process.env.AT_SENDER || 'CHIBOMBO';
    if(!username || !apikey) return res.json({success:false, error:'API Key not set'});
    const form = new URLSearchParams();
    form.append('username', username);
    form.append('to', to);
    form.append('message', message);
    form.append('from', from);
    const resp = await fetch('https://api.africastalking.com/version1/messaging', {
      method:'POST',
      headers:{ 'apikey': apikey, 'Content-Type':'application/x-www-form-urlencoded', 'Accept':'application/json' },
      body: form
    });
    const data = await resp.json();
    const rec = data.SMSMessageData?.Recipients?.[0];
    if(rec && rec.status === 'Success') return res.json({success:true, data});
    else return res.json({success:false, error: JSON.stringify(data)});
  }catch(e){ return res.json({success:false, error:e.message}); }
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('Running on '+PORT));

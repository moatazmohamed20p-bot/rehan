import express from "express";
import fetch from "node-fetch";

const app = express();

// بيانات Meta (تحطها في Render Environment)
const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;
const REDIRECT_URI = "https://YOUR-SERVER.onrender.com/callback";

// اختبار
app.get("/", (req, res) => {
  res.send("Server is running");
});

// تسجيل الدخول
app.get("/login", (req, res) => {
  const url =
    `https://www.facebook.com/v19.0/dialog/oauth` +
    `?client_id=${CLIENT_ID}` +
    `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}` +
    `&scope=instagram_basic,pages_show_list`;
  res.redirect(url);
});

// الرجوع بعد تسجيل الدخول
app.get("/callback", async (req, res) => {
  try {
    const code = req.query.code;
    
    // Access Token
    const tokenRes = await fetch(
      `https://graph.facebook.com/v19.0/oauth/access_token` +
      `?client_id=${CLIENT_ID}` +
      `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}` +
      `&client_secret=${CLIENT_SECRET}` +
      `&code=${code}`
    );
    const tokenData = await tokenRes.json();
    const accessToken = tokenData.access_token;
    
    // بيانات إنستجرام
    const igRes = await fetch(
      `https://graph.facebook.com/v19.0/me?fields=instagram_accounts{username,followers_count,media_count,biography,profile_picture_url}&access_token=${accessToken}`
    );
    const ig = await igRes.json();
    const user = ig.instagram_accounts.data[0];
    
    // عرض البيانات فقط (من غير حفظ)
    res.send(`
      <h2>تم تسجيل الدخول بنجاح ✅</h2>
      <p><b>Username:</b> ${user.username}</p>
      <p><b>Followers:</b> ${user.followers_count}</p>
      <p><b>Posts:</b> ${user.media_count}</p>
      <p><b>Bio:</b> ${user.biography}</p>
      <img src="${user.profile_picture_url}" width="120">
    `);
    
  } catch {
    res.send("حصل خطأ أثناء تسجيل الدخول");
  }
});

app.listen(3000);
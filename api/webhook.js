const axios = require('axios');

// 5. Tách biệt việc gửi tin nhắn thành hàm sendZaloMessage(userId, text) để tái sử dụng.
async function sendZaloMessage(userId, text) {
  const accessToken = process.env.ZALO_ACCESS_TOKEN;
  if (!accessToken) {
    console.error('ZALO_ACCESS_TOKEN is not configured in environment variables.');
    return;
  }

  try {
    const response = await axios.post(
      'https://openapi.zalo.me/v3.0/oa/message/cs',
      {
        recipient: {
          user_id: userId
        },
        message: {
          text: text
        }
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'access_token': accessToken
        }
      }
    );
    console.log('Successfully sent Zalo message:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error sending Zalo message:', error.response ? error.response.data : error.message);
    throw error;
  }
}

// Function to call Cloudflare AI REST API using Llama model
async function callCloudflareAI(prompt) {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;

  if (!accountId || !apiToken) {
    console.error('Cloudflare configuration missing (CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN)');
    return 'Lỗi: Chưa cấu hình thông tin kết nối Cloudflare AI.';
  }

  try {
    const response = await axios.post(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/meta/llama-3.1-8b-instruct`,
      {
        messages: [
          { role: 'system', content: 'You are a helpful Zalo Bot assistant.' },
          { role: 'user', content: prompt }
        ]
      },
      {
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.data && response.data.result && response.data.result.response) {
      return response.data.result.response;
    } else {
      console.error('Unexpected Cloudflare AI response:', response.data);
      return 'Lỗi: Không nhận được câu trả lời từ AI.';
    }
  } catch (error) {
    console.error('Error calling Cloudflare AI:', error.response ? error.response.data : error.message);
    return 'Lỗi: Không thể kết nối với dịch vụ Cloudflare AI.';
  }
}

// Main handler for Vercel Serverless Function
const handler = async (req, res) => {
  // 1. Luôn trả về HTTP 200 ngay đầu hàm để xác nhận Webhook với Zalo.
  res.status(200).send('OK');

  // Xử lý logic webhook bất đồng bộ sau khi trả về response cho Zalo
  (async () => {
    try {
      const body = req.body;
      if (!body) return;

      // 2. Kiểm tra event user_send_text
      if (body.event_name !== 'user_send_text') {
        return;
      }

      const senderId = body.sender ? body.sender.id : null;
      const messageObj = body.message;
      if (!senderId || !messageObj || !messageObj.text) {
        return;
      }

      const text = messageObj.text;

      // Chỉ định tuyến 2 lệnh duy nhất
      if (text === '/menu') {
        // - /menu: Trả về danh sách lệnh
        await sendZaloMessage(senderId, "Danh sách lệnh:\n1. /ai [câu hỏi] : Giao tiếp với AI");
      } else if (text[0] === '/' && text[1] === 'a' && text[2] === 'i' && text[3] === ' ') {
        // - /ai [câu hỏi]: Tách nội dung câu hỏi
        // Bắt buộc phải sử dụng một vòng lặp for cơ bản để cộng gộp từng ký tự từ vị trí index 4 đến cuối chuỗi.
        // Tuyệt đối không sử dụng các hàm xử lý chuỗi tích hợp sẵn.
        let question = '';
        for (let i = 4; i < text.length; i++) {
          question += text[i];
        }

        // 3. Gửi dữ liệu tới API @cf/meta/llama-3.1-8b-instruct và lấy câu trả lời
        const aiResponse = await callCloudflareAI(question);

        // Gửi câu trả lời về cho người dùng
        await sendZaloMessage(senderId, aiResponse);
      } else {
        // 4. Xử lý ngoại lệ: Nếu người dùng nhập sai lệnh
        await sendZaloMessage(senderId, "Lệnh không hợp lệ. Gõ /menu để xem chức năng.");
      }
    } catch (err) {
      console.error('Error processing webhook event:', err);
    }
  })();
};

// Export handler for Vercel Serverless Function
module.exports = handler;

// Cấu hình chạy local qua Express khi chạy trực tiếp file này (ví dụ: node api/webhook.js)
if (require.main === module) {
  const express = require('express');
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(express.json());

  app.post('/api/webhook', handler);
  app.post('/', handler);

  app.listen(PORT, () => {
    console.log(`Server is running locally at http://localhost:${PORT}`);
    console.log(`Webhook endpoint is ready at http://localhost:${PORT}/api/webhook`);
  });
}

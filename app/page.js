'use client';
import { useState } from 'react';

export default function Home() {
  const [input, setInput] = useState('');
  const [image, setImage] = useState(null);
  const [chatLog, setChatLog] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // 處理學生上載圖片，轉成 Base64
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setImage(reader.result);
    reader.readAsDataURL(file);
  };

  const sendMessage = async () => {
    if (!input && !image) return; // 冇打字又冇圖就唔俾禁發送

    // 顯示學生嘅問題
    setChatLog([...chatLog, { role: 'user', text: input, img: image }]);
    setIsLoading(true);
    setInput(''); // 清空輸入框

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // 注意：呢度你傳去後端嘅變數叫 userMessage 同 base64Image
        // 如果你後端 route.js 係用 const { message } = await req.json(); 接收，
        // 咁你呢度就要改返做 { message: input, image: base64Image }。
        // 為咗配合你依家嘅寫法，我將佢統一改做 message
        body: JSON.stringify({ message: input, image: image }),
      });

      const data = await res.json();

      // 修正呢度！將 data.reply 改做 data.text，並加入錯誤處理
      const aiResponse = data.text || data.error || '阿 Sir 諗唔到點答...';

      setChatLog((prev) => [...prev, { role: 'ai', text: aiResponse }]);
    } catch (error) {
      setChatLog((prev) => [
        ...prev,
        { role: 'ai', text: '網絡錯誤，請再試一次。' },
      ]);
    }

    setImage(null); // 清空圖片
    setIsLoading(false);
  };

  return (
    <div
      style={{
        padding: '30px',
        maxWidth: '700px',
        margin: 'auto',
        fontFamily: 'sans-serif',
      }}
    >
      <h1 style={{ borderBottom: '2px solid #333', paddingBottom: '10px' }}>
        👨‍🏫 數學阿 Sir (Gemini 驅動)
      </h1>

      {/* 對話顯示區 */}
      <div
        style={{
          height: '500px',
          overflowY: 'auto',
          border: '1px solid #ccc',
          padding: '15px',
          borderRadius: '8px',
          marginBottom: '15px',
          backgroundColor: '#f9f9f9',
        }}
      >
        {chatLog.length === 0 && (
          <p style={{ color: '#666', textAlign: 'center' }}>
            同學，有咩數學題唔識？影張相或者打字問我啦！
          </p>
        )}

        {chatLog.map((msg, i) => (
          <div
            key={i}
            style={{
              marginBottom: '15px',
              textAlign: msg.role === 'user' ? 'right' : 'left',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                padding: '12px',
                borderRadius: '8px',
                backgroundColor: msg.role === 'user' ? '#007bff' : '#e9ecef',
                color: msg.role === 'user' ? 'white' : 'black',
                maxWidth: '80%',
                textAlign: 'left',
                whiteSpace: 'pre-wrap',
              }}
            >
              <strong>{msg.role === 'user' ? '你' : '阿 Sir'}: </strong>
              <br />
              {msg.img && (
                <img
                  src={msg.img}
                  alt="upload"
                  style={{
                    maxWidth: '200px',
                    display: 'block',
                    marginBottom: '8px',
                    borderRadius: '4px',
                  }}
                />
              )}
              {msg.text}
            </span>
          </div>
        ))}
        {isLoading && (
          <p style={{ color: '#888', textAlign: 'left' }}>
            阿 Sir 睇緊你條數...
          </p>
        )}
      </div>

      {/* 輸入區 */}
      <div style={{ display: 'flex', gap: '10px', flexDirection: 'column' }}>
        {image && (
          <p style={{ fontSize: '12px', color: 'green', margin: 0 }}>
            ✅ 圖片已上載 (發送後會清空)
          </p>
        )}
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            style={{ width: '220px' }}
          />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="輸入問題，按 Enter 發送..."
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: '4px',
              border: '1px solid #ccc',
            }}
          />
          <button
            onClick={sendMessage}
            disabled={isLoading}
            style={{
              padding: '10px 20px',
              backgroundColor: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            發送
          </button>
        </div>
      </div>
    </div>
  );
}

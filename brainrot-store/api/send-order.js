// api/send-order.js
const BOT_TOKEN = '8436915264:AAFtnBIr0ME5Rixy9epoho160C7nKHrI9N4';
const ADMIN_CHAT_ID = '6606016215';

export default async function handler(req, res) {
  // Разрешаем CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Только POST запросы' });
  }

  try {
    const orderData = req.body;

    // Проверяем обязательные поля
    const requiredFields = ['id', 'roblox_username', 'telegram', 'total', 'items'];
    for (const field of requiredFields) {
      if (!orderData[field]) {
        return res.status(400).json({ 
          success: false, 
          error: `Отсутствует поле: ${field}` 
        });
      }
    }

    // Формируем сообщение для Telegram
    let message = `🛒 *НОВЫЙ ЗАКАЗ #${orderData.id}*\n\n`;
    message += `🎮 *Roblox ник:* ${orderData.roblox_username}\n`;
    message += `📞 *Telegram:* ${orderData.telegram}\n`;
    message += `💎 *Сумма:* ${orderData.total} руб.\n`;
    message += `⏰ *Время:* ${orderData.timestamp}\n`;
    message += `📱 *Номер для оплаты:* ${orderData.payment_phone}\n\n`;
    message += `📦 *Состав заказа:*\n`;

    let totalPrice = 0;
    orderData.items.forEach(item => {
      message += `• ${item.name} - ${item.price} руб.\n`;
      totalPrice += item.price;
    });

    message += `\n💰 *Итого:* ${totalPrice} руб.\n`;
    message += `⚡ *Статус:* Ожидает оплаты\n`;
    message += `💳 *Комментарий к переводу:* ${orderData.id}\n\n`;
    message += `*После оплаты проверьте перевод и доставьте товар!*`;

    // Отправляем в Telegram
    const telegramResponse = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: ADMIN_CHAT_ID,
        text: message,
        parse_mode: 'Markdown'
      })
    });

    const telegramResult = await telegramResponse.json();

    if (!telegramResult.ok) {
      return res.status(500).json({ 
        success: false, 
        error: 'Ошибка Telegram: ' + (telegramResult.description || 'Неизвестная ошибка')
      });
    }

    return res.status(200).json({ 
      success: true, 
      message: 'Заказ отправлен в Telegram',
      order_id: orderData.id
    });

  } catch (error) {
    return res.status(500).json({ 
      success: false, 
      error: 'Ошибка сервера: ' + error.message 
    });
  }
}
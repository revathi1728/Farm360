import axios from 'axios';

/**
 * Service to interface with Meta's WhatsApp Business Cloud API.
 * In development, if credentials are mock/missing, it prints details to console.
 */
export const sendWhatsAppMessage = async ({ recipientPhone, templateName, parameters }) => {
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const apiVersion = process.env.WHATSAPP_API_VERSION || 'v19.0';

  const isMock = !phoneId || !accessToken || phoneId === 'mock_id' || accessToken === 'mock_token';

  // Format recipient number (strip non-digits, ensure country code is present)
  let formattedPhone = recipientPhone.replace(/\D/g, '');
  if (formattedPhone.length === 10) {
    formattedPhone = '91' + formattedPhone;
  }

  const payload = {
    messaging_product: 'whatsapp',
    to: formattedPhone,
    type: 'template',
    template: {
      name: templateName,
      language: {
        code: 'en_US'
      },
      components: [
        {
          type: 'body',
          parameters: parameters.map((param) => ({
            type: 'text',
            text: String(param)
          }))
        }
      ]
    }
  };

  if (isMock) {
    console.log('---------------- WHATSAPP MOCK LOGGER ----------------');
    console.log(`To: +${formattedPhone}`);
    console.log(`Template: ${templateName}`);
    console.log('Parameters:', parameters);
    console.log('------------------------------------------------------');
    return { success: true, mock: true };
  }

  try {
    const url = `https://graph.facebook.com/${apiVersion}/${phoneId}/messages`;
    const response = await axios.post(url, payload, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`WhatsApp API Success: Message sent to ${formattedPhone}. Message ID: ${response.data.messages[0].id}`);
    return { success: true, messageId: response.data.messages[0].id };
  } catch (error) {
    console.error('WhatsApp API Error:', error.response ? error.response.data : error.message);
    return { success: false, error: error.response ? error.response.data : error.message };
  }
};

export const sendLoanDueReminder = async (farmerName, recipientPhone, principal, dueDate, balanceDue) => {
  return await sendWhatsAppMessage({
    recipientPhone,
    templateName: process.env.WHATSAPP_LOAN_DUE_TEMPLATE || 'loan_due_reminder',
    parameters: [
      farmerName,
      `₹${principal}`,
      new Date(dueDate).toLocaleDateString(),
      `₹${balanceDue}`
    ]
  });
};

export const sendPaymentConfirmation = async (farmerName, recipientPhone, amountPaid, remainingBalance) => {
  return await sendWhatsAppMessage({
    recipientPhone,
    templateName: process.env.WHATSAPP_PAYMENT_CONFIRMATION_TEMPLATE || 'payment_confirmation',
    parameters: [
      farmerName,
      `₹${amountPaid}`,
      `₹${remainingBalance}`,
      new Date().toLocaleDateString()
    ]
  });
};

export const sendBookingConfirmation = async (farmerName, recipientPhone, tractorName, startDate, endDate, cost) => {
  return await sendWhatsAppMessage({
    recipientPhone,
    templateName: process.env.WHATSAPP_BOOKING_CONFIRMATION_TEMPLATE || 'booking_confirmation',
    parameters: [
      farmerName,
      tractorName,
      new Date(startDate).toLocaleDateString(),
      new Date(endDate).toLocaleDateString(),
      `₹${cost}`
    ]
  });
};

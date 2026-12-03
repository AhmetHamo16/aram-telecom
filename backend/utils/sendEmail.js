const https = require('https');
const nodemailer = require('nodemailer');

const BRAND_NAME = 'ARAM';

const escapeHtml = (value = '') => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const safeUrl = (value = '') => (/^https?:\/\//i.test(String(value || '')) ? escapeHtml(value) : '');

const stripHtml = (html = '') =>
  String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const isPlaceholderValue = (value = '') => {
  const normalized = String(value || '').trim().toLowerCase();
  return !normalized || ['placeholder', 'replace_with_email_password', 'changeme'].includes(normalized);
};

const sendWithResendApi = ({ apiKey, fromAddress, fromName, replyTo, to, subject, html, text }) => new Promise((resolve, reject) => {
  const body = JSON.stringify({
    from: `${fromName} <${fromAddress}>`,
    ...(replyTo ? { reply_to: replyTo } : {}),
    to: [to],
    subject,
    html,
    text,
  });

  const request = https.request('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(body),
    },
    timeout: 15000,
  }, (response) => {
    let raw = '';
    response.setEncoding('utf8');
    response.on('data', (chunk) => {
      raw += chunk;
    });
    response.on('end', () => {
      let payload = {};
      try {
        payload = raw ? JSON.parse(raw) : {};
      } catch (_error) {
        payload = { raw };
      }

      if (response.statusCode >= 200 && response.statusCode < 300) {
        resolve(payload);
        return;
      }

      const error = new Error(payload?.message || `Resend API request failed with status ${response.statusCode}`);
      error.code = 'RESEND_API_ERROR';
      error.response = payload;
      error.responseCode = response.statusCode;
      reject(error);
    });
  });

  request.on('timeout', () => {
    request.destroy(new Error('Resend API request timed out'));
  });

  request.on('error', (error) => {
    reject(error);
  });

  request.write(body);
  request.end();
});

const sendEmail = async ({ to, subject, type, data }) => {
  const emailHost = String(process.env.EMAIL_HOST || '').trim();
  const emailUser = String(process.env.EMAIL_USER || '').trim();
  const emailPass = String(process.env.EMAIL_PASS || '');
  const resendApiKey = String(process.env.RESEND_API_KEY || '').trim()
    || (String(emailPass || '').trim().startsWith('re_') ? String(emailPass || '').trim() : '');
  const requestedFromAddress = String(
    process.env.EMAIL_FROM || process.env.STORE_EMAIL || emailUser
  ).trim();
  const fromAddress = resendApiKey
    ? String(process.env.RESEND_FROM || process.env.EMAIL_FROM || '').trim()
    : requestedFromAddress;
  const fromName = String(process.env.STORE_NAME || `${BRAND_NAME} Telecom`).trim();
  const replyTo = String(process.env.STORE_EMAIL || 'aramtelekom@gmail.com').trim();
  const hasResendApiConfig = Boolean(resendApiKey && fromAddress);
  const hasSmtpConfig = Boolean(
    emailHost &&
    emailUser &&
    emailPass &&
    !isPlaceholderValue(emailPass)
  );

  if (!hasResendApiConfig && !hasSmtpConfig) {
    console.warn(
      `Email skipped for "${subject}" because neither Resend API nor SMTP settings are configured correctly.`,
      {
        emailHost,
        emailUser,
        emailFrom: fromAddress,
        hasResendApiKey: Boolean(resendApiKey),
        hasEmailPass: Boolean(emailPass),
        placeholderPassword: isPlaceholderValue(emailPass),
      }
    );
    return false;
  }

  const smtpPort = Number(process.env.EMAIL_PORT || 465);
  const smtpSecure = String(process.env.EMAIL_SECURE || '').trim()
    ? String(process.env.EMAIL_SECURE).trim().toLowerCase() === 'true'
    : smtpPort === 465;
  const transporter = hasSmtpConfig
    ? nodemailer.createTransport({
        host: emailHost,
        port: smtpPort,
        secure: smtpSecure,
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
        auth: {
          user: emailUser,
          pass: emailPass,
        },
      })
    : null;

  const language = ['ar', 'tr', 'en'].includes(data?.language) ? data.language : 'en';
  const isRtl = language === 'ar';
  let htmlContent = '';

  switch (type) {
    case 'orderStatusUpdate': {
      const copy = {
        ar: {
          intro: `تحديث جديد بخصوص طلبك من ${BRAND_NAME}.`,
          fallbackTitle: 'تحديث حالة الطلب',
          fallbackGreeting: 'مرحباً',
          fallbackCustomer: `عميل ${BRAND_NAME}`,
          detailsLabel: 'تفاصيل الطلب',
          orderIdLabel: 'رقم الطلب',
          trackingLabel: 'رقم التتبع',
          fallbackCta: 'متابعة حالة الطلب',
          footer: 'هواتف جديدة ومستعملة مفحوصة، إكسسوارات وأجهزة بلايستيشن — بضمان وخدمة ما بعد البيع.',
        },
        tr: {
          intro: `${BRAND_NAME} siparişinizle ilgili yeni bir güncelleme var.`,
          fallbackTitle: 'Sipariş güncellemesi',
          fallbackGreeting: 'Merhaba',
          fallbackCustomer: `${BRAND_NAME} müşterisi`,
          detailsLabel: 'Sipariş detayları',
          orderIdLabel: 'Sipariş no',
          trackingLabel: 'Takip numarası',
          fallbackCta: 'Sipariş durumunu görüntüle',
          footer: 'Sıfır ve test edilmiş ikinci el telefonlar, aksesuarlar ve PlayStation — garanti ve satış sonrası destekle.',
        },
        en: {
          intro: `There is a new update on your ${BRAND_NAME} order.`,
          fallbackTitle: 'Order update',
          fallbackGreeting: 'Hello',
          fallbackCustomer: `${BRAND_NAME} customer`,
          detailsLabel: 'Order details',
          orderIdLabel: 'Order ID',
          trackingLabel: 'Tracking number',
          fallbackCta: 'View order status',
          footer: 'New and inspected used phones, accessories and PlayStation — with warranty and after-sales support.',
        },
      }[language];
      const align = isRtl ? 'left' : 'right';
      const trackUrl = safeUrl(data.trackUrl);

      htmlContent = `
        <div style="margin:0;padding:0;background:#f1f4f9;direction:${isRtl ? 'rtl' : 'ltr'};font-family:Arial,Helvetica,sans-serif;">
          <div style="max-width:640px;margin:0 auto;padding:32px 16px;">
            <div style="background:#0f1b33;border-radius:18px 18px 0 0;padding:26px 30px;color:#ffffff;">
              <div style="font-size:22px;font-weight:800;letter-spacing:0.12em;">${BRAND_NAME}<span style="color:#f5920a;font-size:12px;letter-spacing:0.3em;margin-inline-start:8px;">TELECOM</span></div>
              <h2 style="margin:22px 0 8px;font-size:26px;line-height:1.3;font-weight:700;">${escapeHtml(data.title || copy.fallbackTitle)}</h2>
              <p style="margin:0;font-size:14px;line-height:1.7;color:#c9d3e6;">${copy.intro}</p>
            </div>
            <div style="background:#ffffff;border:1px solid #e3e8f0;border-top:none;border-radius:0 0 18px 18px;padding:30px;">
              <p style="margin:0 0 14px;color:#0f1b33;font-size:16px;line-height:1.8;">
                ${escapeHtml(data.greeting || copy.fallbackGreeting)} ${escapeHtml(data.customerName || copy.fallbackCustomer)},
              </p>
              <p style="margin:0 0 22px;color:#44516a;font-size:15px;line-height:1.9;">${escapeHtml(data.message)}</p>
              <div style="border:1px solid #e3e8f0;border-radius:14px;background:#f8fafc;padding:18px 20px;margin:0 0 24px;">
                <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#e56b00;font-weight:700;margin-bottom:12px;">${copy.detailsLabel}</div>
                <table role="presentation" style="width:100%;border-collapse:collapse;">
                  <tr>
                    <td style="padding:0 0 8px;color:#6b7690;font-size:13px;">${copy.orderIdLabel}</td>
                    <td style="padding:0 0 8px;color:#0f1b33;font-size:14px;font-weight:700;text-align:${align};">${escapeHtml(data.orderId)}</td>
                  </tr>
                  ${data.trackingNumber ? `
                  <tr>
                    <td style="padding:8px 0 0;border-top:1px solid #e3e8f0;color:#6b7690;font-size:13px;">${copy.trackingLabel}</td>
                    <td style="padding:8px 0 0;border-top:1px solid #e3e8f0;color:#0f1b33;font-size:14px;font-weight:700;text-align:${align};">${escapeHtml(data.trackingNumber)}</td>
                  </tr>` : ''}
                </table>
              </div>
              ${trackUrl ? `
              <div style="margin:0 0 24px;">
                <a href="${trackUrl}" style="display:inline-block;padding:14px 26px;border-radius:10px;text-decoration:none;background:#e56b00;color:#ffffff;font-size:14px;font-weight:700;">
                  ${escapeHtml(data.cta || copy.fallbackCta)}
                </a>
              </div>` : ''}
              <p style="margin:0;padding-top:16px;border-top:1px solid #e3e8f0;color:#8a94a8;font-size:12px;line-height:1.8;">
                <strong style="color:#0f1b33;">${BRAND_NAME} Telecom</strong><br />${copy.footer}
              </p>
            </div>
          </div>
        </div>
      `;
      break;
    }
    case 'passwordReset': {
      const resetUrl = safeUrl(data.resetUrl);
      htmlContent = `
        <div style="font-family:Arial,Helvetica,sans-serif;background:#f1f4f9;padding:32px 16px;">
          <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;padding:30px;text-align:center;border:1px solid #e3e8f0;">
            <div style="font-size:20px;font-weight:800;letter-spacing:0.12em;color:#0f1b33;">${BRAND_NAME}</div>
            <h2 style="color:#0f1b33;margin:20px 0 10px;">Password reset request</h2>
            <p style="color:#44516a;line-height:1.7;">Click the button below to choose a new password. This link is valid for 1 hour. If you did not request this, you can ignore this email.</p>
            <a href="${resetUrl}" style="background:#e56b00;color:#ffffff;padding:13px 26px;border-radius:10px;text-decoration:none;display:inline-block;margin-top:16px;font-weight:700;">Reset password</a>
          </div>
        </div>
      `;
      break;
    }
    default:
      htmlContent = `<p>${BRAND_NAME} Telecom</p>`;
  }

  const mailOptions = {
    from: `"${fromName}" <${fromAddress}>`,
    replyTo,
    to,
    subject,
    html: htmlContent,
    text: stripHtml(htmlContent),
  };

  const trySmtpDelivery = async (errorContext = null) => {
    if (!transporter) {
      return false;
    }

    if (errorContext) {
      console.warn('Falling back to SMTP after Resend failure.', {
        subject,
        to,
        message: errorContext.message,
        code: errorContext.code,
        responseCode: errorContext.responseCode,
      });
    }

    console.log('Attempting email delivery via SMTP', {
      to,
      subject,
      type,
      fromAddress,
      smtpHost: emailHost,
      smtpPort,
      smtpSecure,
    });

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully via SMTP', {
      messageId: info.messageId,
      accepted: info.accepted,
      rejected: info.rejected,
      response: info.response,
    });
    return true;
  };

  try {
    if (hasResendApiConfig) {
      try {
        console.log('Attempting email delivery via Resend API', {
          to,
          subject,
          type,
          fromAddress,
        });

        const apiResult = await sendWithResendApi({
          replyTo,
          apiKey: resendApiKey,
          fromAddress,
          fromName,
          to,
          subject,
          html: htmlContent,
          text: stripHtml(htmlContent),
        });

        console.log('Email sent successfully via Resend API', {
          id: apiResult?.id,
          to,
          subject,
        });
        return true;
      } catch (resendError) {
        console.error('Resend API delivery failed', {
          to,
          subject,
          type,
          fromAddress,
          message: resendError?.message,
          code: resendError?.code,
          responseCode: resendError?.responseCode,
          response: resendError?.response,
        });

        // When a Resend API key is configured, prefer failing loudly instead of
        // timing out on SMTP fallback. Railway frequently blocks or times out
        // outbound SMTP, while the HTTP API remains available.
        throw resendError;
      }
    }

    return await trySmtpDelivery();
  } catch (error) {
    console.error('Email sending failed:', {
      message: error.message,
      code: error.code,
      command: error.command,
      response: error.response,
      responseCode: error.responseCode,
      to,
      subject,
      type,
      fromAddress,
      smtpHost: emailHost,
      smtpPort,
      smtpSecure,
    });
    return false;
  }
};

module.exports = sendEmail;

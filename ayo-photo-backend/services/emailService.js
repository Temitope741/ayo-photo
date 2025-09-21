const { Resend } = require('resend');

class EmailService {
  constructor() {
    this.resend = null;
    this.initializeResend();
  }

  initializeResend() {
    try {
      if (!process.env.RESEND_API_KEY) {
        throw new Error('RESEND_API_KEY is not configured in environment variables');
      }

      this.resend = new Resend(process.env.RESEND_API_KEY);
      console.log('✅ Resend email service initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize Resend email service:', error.message);
    }
  }

  async verifyConnection() {
    try {
      // Resend doesn't have a verify method, but we can test with the API key
      if (this.resend && process.env.RESEND_API_KEY) {
        console.log('✅ Resend email service ready');
        return true;
      }
      return false;
    } catch (error) {
      console.error('❌ Resend email service verification failed:', error.message);
      return false;
    }
  }

  formatServiceName(service) {
    const serviceMap = {
      'wedding': 'Wedding Photography',
      'portrait': 'Portrait Session',
      'commercial': 'Commercial Photography',
      'event': 'Event Photography',
      'other': 'Other / Custom'
    };
    return serviceMap[service] || service;
  }

  formatDate(dateString) {
    if (!dateString || dateString === 'Not specified') return 'Not specified';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  }

  generateEmailHTML(data) {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Contact Form Submission</title>
        <style>
            body { 
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; 
              line-height: 1.6; 
              margin: 0; 
              padding: 20px; 
              background-color: #f8fafc; 
              color: #1f2937;
            }
            .container { 
              max-width: 600px; 
              margin: 0 auto; 
              background-color: white; 
              border-radius: 12px; 
              box-shadow: 0 10px 25px rgba(0,0,0,0.1); 
              overflow: hidden; 
              border: 1px solid #e5e7eb;
            }
            .header { 
              background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); 
              padding: 40px 30px; 
              color: white; 
              text-align: center; 
              position: relative;
            }
            .header::before {
              content: '';
              position: absolute;
              top: 0;
              left: 0;
              right: 0;
              bottom: 0;
              background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="camera" patternUnits="userSpaceOnUse" width="20" height="20"><circle cx="10" cy="10" r="2" fill="rgba(255,255,255,0.1)"/></pattern></defs><rect width="100" height="100" fill="url(%23camera)"/></svg>');
              opacity: 0.1;
            }
            .header h1 { 
              margin: 0; 
              font-size: 32px; 
              font-weight: 700; 
              position: relative;
              z-index: 1;
            }
            .header p { 
              margin: 12px 0 0 0; 
              opacity: 0.95; 
              font-size: 18px;
              position: relative;
              z-index: 1;
            }
            .content { 
              padding: 40px 30px; 
            }
            .priority-badge {
              display: inline-flex;
              align-items: center;
              background: linear-gradient(135deg, #ef4444, #dc2626);
              color: white;
              padding: 8px 16px;
              border-radius: 20px;
              font-size: 14px;
              font-weight: 600;
              margin-bottom: 24px;
              box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
            }
            .contact-id { 
              background: linear-gradient(135deg, #fef3c7, #fde68a); 
              border: 1px solid #f59e0b;
              padding: 16px; 
              border-radius: 8px; 
              font-family: 'SF Mono', Monaco, monospace; 
              font-size: 14px; 
              margin-bottom: 24px;
              color: #92400e;
              font-weight: 600;
            }
            .field { 
              margin-bottom: 24px; 
              border-bottom: 1px solid #f3f4f6; 
              padding-bottom: 20px; 
            }
            .field:last-child { 
              border-bottom: none; 
              margin-bottom: 0; 
            }
            .label { 
              font-weight: 700; 
              color: #374151; 
              margin-bottom: 8px; 
              font-size: 14px; 
              text-transform: uppercase; 
              letter-spacing: 1px;
              display: flex;
              align-items: center;
            }
            .label-icon {
              margin-right: 8px;
              font-size: 16px;
            }
            .value { 
              color: #1f2937; 
              font-size: 16px; 
              font-weight: 500;
            }
            .value a {
              color: #f59e0b;
              text-decoration: none;
              transition: color 0.2s;
            }
            .value a:hover {
              color: #d97706;
              text-decoration: underline;
            }
            .message-field .value { 
              background: linear-gradient(135deg, #f9fafb, #f3f4f6); 
              padding: 20px; 
              border-radius: 8px; 
              border-left: 4px solid #f59e0b;
              font-style: italic;
              line-height: 1.7;
            }
            .service-highlight {
              background: linear-gradient(135deg, #dbeafe, #bfdbfe);
              color: #1e40af;
              padding: 4px 12px;
              border-radius: 16px;
              font-weight: 700;
              display: inline-block;
            }
            .timestamp { 
              text-align: center; 
              color: #6b7280; 
              font-size: 13px; 
              margin-top: 30px; 
              padding-top: 20px; 
              border-top: 2px solid #f3f4f6;
              font-style: italic;
            }
            .footer {
              background: #f8fafc;
              padding: 20px 30px;
              text-align: center;
              border-top: 1px solid #e5e7eb;
            }
            .footer p {
              margin: 0;
              color: #6b7280;
              font-size: 12px;
            }
            @media (max-width: 600px) {
              .container { margin: 10px; border-radius: 8px; }
              .header, .content { padding: 24px 20px; }
              .header h1 { font-size: 24px; }
              .header p { font-size: 16px; }
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>📸 New Photography Inquiry</h1>
                <p>A potential client is interested in your services!</p>
            </div>
            
            <div class="content">
                <div class="priority-badge">
                    🔔 New Contact Form Submission
                </div>
                
                <div class="contact-id">
                    <strong>Contact Reference:</strong> ${data.contactId}
                </div>

                <div class="field">
                    <div class="label">
                        <span class="label-icon">👤</span>
                        Client Name
                    </div>
                    <div class="value">${data.name}</div>
                </div>

                <div class="field">
                    <div class="label">
                        <span class="label-icon">📧</span>
                        Email Address
                    </div>
                    <div class="value">
                        <a href="mailto:${data.email}">${data.email}</a>
                    </div>
                </div>

                <div class="field">
                    <div class="label">
                        <span class="label-icon">📱</span>
                        Phone Number
                    </div>
                    <div class="value">
                        ${data.phone !== 'Not provided' ? `<a href="tel:${data.phone}">${data.phone}</a>` : data.phone}
                    </div>
                </div>

                <div class="field">
                    <div class="label">
                        <span class="label-icon">🎯</span>
                        Service Requested
                    </div>
                    <div class="value">
                        <span class="service-highlight">${this.formatServiceName(data.service)}</span>
                    </div>
                </div>

                <div class="field">
                    <div class="label">
                        <span class="label-icon">📅</span>
                        Preferred Date
                    </div>
                    <div class="value">${this.formatDate(data.date)}</div>
                </div>

                <div class="field message-field">
                    <div class="label">
                        <span class="label-icon">💭</span>
                        Client's Message
                    </div>
                    <div class="value">${data.message.replace(/\n/g, '<br>')}</div>
                </div>

                <div class="timestamp">
                    📅 Submitted on ${new Date(data.submittedAt).toLocaleString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      timeZoneName: 'short'
                    })}
                </div>
            </div>
            
            <div class="footer">
                <p>
                    🎯 <strong>Remember:</strong> Aim to respond within 24 hours for the best client experience!<br>
                    📧 Reply directly to this email to respond to ${data.name}
                </p>
            </div>
        </div>
    </body>
    </html>
    `;
  }

  generateEmailText(data) {
    return `
📸 NEW PHOTOGRAPHY INQUIRY - ${data.contactId}

🌟 AYO PHOTOGRAPHY CONTACT FORM SUBMISSION

Client Details:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
👤 Name: ${data.name}
📧 Email: ${data.email}
📱 Phone: ${data.phone}
🎯 Service: ${this.formatServiceName(data.service)}
📅 Preferred Date: ${this.formatDate(data.date)}

💭 Client's Message:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${data.message}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📅 Submitted: ${new Date(data.submittedAt).toLocaleString()}
🆔 Contact ID: ${data.contactId}

🎯 Action Required: Respond within 24 hours for best client experience!
📧 Reply to: ${data.email}
    `.trim();
  }

  async sendContactEmail(data) {
    try {
      if (!this.resend) {
        throw new Error('Resend email service not initialized');
      }

      const emailOptions = {
        from: process.env.EMAIL_FROM || 'Ayo Photography <noreply@yourdomain.com>',
        to: [process.env.EMAIL_TO],
        subject: `📸 New Photography Inquiry from ${data.name} - ${this.formatServiceName(data.service)}`,
        text: this.generateEmailText(data),
        html: this.generateEmailHTML(data),
        reply_to: data.email,
        headers: {
          'X-Contact-ID': data.contactId,
          'X-Service-Type': data.service,
          'X-Client-Email': data.email,
          'X-Priority': '1'
        },
        tags: [
          { name: 'category', value: 'contact-form' },
          { name: 'service', value: data.service },
          { name: 'source', value: 'photography-website' }
        ]
      };

      console.log('📧 Sending email via Resend to:', process.env.EMAIL_TO);
      
      const result = await this.resend.emails.send(emailOptions);
      
      console.log('✅ Email sent successfully via Resend:', result.data?.id);
      
      return {
        success: true,
        messageId: result.data?.id,
        contactId: data.contactId
      };

    } catch (error) {
      console.error('❌ Resend email sending failed:', error);
      
      // Check for specific Resend errors
      let errorMessage = error.message;
      if (error.message?.includes('API key')) {
        errorMessage = 'Email service configuration error';
      } else if (error.message?.includes('domain')) {
        errorMessage = 'Email domain verification required';
      }
      
      return {
        success: false,
        error: errorMessage,
        warning: 'Email notification failed, but your inquiry was received and will be processed manually.'
      };
    }
  }

  // Send test email to verify Resend setup
  async sendTestEmail() {
    const testData = {
      contactId: 'TEST_' + Date.now(),
      name: 'Test Client',
      email: 'test@example.com',
      phone: '+1 (555) 123-4567',
      service: 'portrait',
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
      message: 'This is a test message to verify Resend email configuration. If you receive this, your email service is working correctly!',
      submittedAt: new Date().toISOString()
    };

    console.log('🧪 Sending test email via Resend...');
    return await this.sendContactEmail(testData);
  }

  // Get email service status
  getServiceStatus() {
    return {
      service: 'Resend',
      initialized: !!this.resend,
      apiKeyConfigured: !!process.env.RESEND_API_KEY,
      fromEmail: process.env.EMAIL_FROM,
      toEmail: process.env.EMAIL_TO
    };
  }
}

module.exports = new EmailService();
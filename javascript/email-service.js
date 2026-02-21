/**
 * Email Service Module - Professional Design
 * Handles sending emails for request approvals and notifications
 */

const EmailService = {
    config: {
        facebookPageUrl: 'https://www.facebook.com/karl.floresca.90/',
        fromEmail: 'flarescakarl@gmail.com',
        fromName: 'Karl Anthony T. Floresca',
        serviceID: 'service_Commi',
        templateID: 'template_w6c2mla',
        publicKey: 'NyDGKMmA5TEg2ejKS'
    },

    /**
     * Send approval email to client
     */
    async sendApprovalEmail(request) {
        try {
            const html = this.generateApprovalHTML(request);
            
            const response = await this.sendEmail({
                to: request.email,
                name: request.name,
                subject: `🎉 Request Approved - ${request.subject || 'Your Request'}`,
                html: html
            });
            
            return { success: true, message: 'Approval email sent', data: response };
        } catch (error) {
            console.error('❌ Error sending approval email:', error);
            return { success: false, error: error.message };
        }
    },

    /**
     * Send negotiation email to client
     */
    async sendNegotiationEmail(request) {
        try {
            const html = this.generateNegotiationHTML(request);
            
            const response = await this.sendEmail({
                to: request.email,
                name: request.name,
                subject: `💬 Let's Discuss - ${request.subject || 'Your Request'}`,
                html: html
            });
            
            return { success: true, message: 'Negotiation email sent', data: response };
        } catch (error) {
            console.error('❌ Error sending negotiation email:', error);
            return { success: false, error: error.message };
        }
    },

    /**
     * Send rejection email to client
     */
    async sendRejectedEmail(request) {
        try {
            const html = this.generateRejectionHTML(request);
            
            const response = await this.sendEmail({
                to: request.email,
                name: request.name,
                subject: `📬 Request Update - ${request.subject || 'Your Request'}`,
                html: html
            });
            
            return { success: true, message: 'Rejection email sent', data: response };
        } catch (error) {
            console.error('❌ Error sending rejection email:', error);
            return { success: false, error: error.message };
        }
    },

    /**
     * Send general notification email
     */
    async sendGeneralEmail(request, customMessage) {
        try {
            const html = this.generateGeneralHTML(request, customMessage);
            
            const response = await this.sendEmail({
                to: request.email,
                name: request.name,
                subject: `📧 Message from Karl - ${request.subject || 'Your Request'}`,
                html: html
            });
            
            return { success: true, message: 'General email sent', data: response };
        } catch (error) {
            console.error('❌ Error sending general email:', error);
            return { success: false, error: error.message };
        }
    },

    /**
     * Core email sending function
     */
    async sendEmail(emailData) {
        if (typeof emailjs === 'undefined') {
            throw new Error('EmailJS library not loaded');
        }

        const templateParams = {
            to_email: emailData.to,
            to_name: emailData.name || 'Valued Client',
            subject: emailData.subject,
            html_content: emailData.html,
            from_name: this.config.fromName,
            from_email: this.config.fromEmail,
            reply_to: this.config.fromEmail
        };

        console.log('📧 Sending email to:', emailData.to);

        try {
            const response = await emailjs.send(
                this.config.serviceID,
                this.config.templateID,
                templateParams,
                this.config.publicKey
            );
            console.log('✅ Email sent successfully');
            return response;
        } catch (error) {
            console.error('❌ EmailJS error:', error);
            throw error;
        }
    },

    /**
     * Generate Approval Email HTML - Professional Design
     */
    generateApprovalHTML(request) {
        const deadlineText = request.deadline
            ? `<tr>
                <td style="padding: 12px 0; border-bottom: 1px solid #e8f5e9;">
                    <span style="color: #666; font-size: 14px;">Deadline</span>
                </td>
                <td style="padding: 12px 0; border-bottom: 1px solid #e8f5e9; text-align: right;">
                    <span style="color: #1a1a1a; font-weight: 600; font-size: 14px;">${new Date(request.deadline).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </td>
            </tr>`
            : '';
        
        const priceText = request.offered_price
            ? `<tr>
                <td style="padding: 12px 0; border-bottom: 1px solid #e8f5e9;">
                    <span style="color: #666; font-size: 14px;">Budget</span>
                </td>
                <td style="padding: 12px 0; border-bottom: 1px solid #e8f5e9; text-align: right;">
                    <span style="color: #2e7d32; font-weight: 700; font-size: 16px;">$${parseFloat(request.offered_price).toFixed(2)}</span>
                </td>
            </tr>`
            : '';

        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
                    <tr>
                        <td style="background: linear-gradient(135deg, #2e7d32 0%, #43a047 100%); padding: 48px 40px; text-align: center;">
                            <div style="background: rgba(255,255,255,0.15); width: 80px; height: 80px; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(10px);">
                                <span style="font-size: 48px; line-height: 1;">✓</span>
                            </div>
                            <h1 style="margin: 0; color: #ffffff; font-size: 32px; font-weight: 700; letter-spacing: -0.5px;">Request Approved</h1>
                            <p style="margin: 12px 0 0; color: rgba(255,255,255,0.9); font-size: 16px; font-weight: 400;">Let's bring your project to life</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 48px 40px;">
                            <p style="margin: 0 0 24px; color: #1a1a1a; font-size: 16px; line-height: 1.6;">
                                Hello <strong style="color: #2e7d32;">${request.name}</strong>,
                            </p>
                            <p style="margin: 0 0 32px; color: #4a4a4a; font-size: 15px; line-height: 1.7;">
                                Great news! I've reviewed your request and I'm excited to work with you on this project. Your vision aligns perfectly with my expertise, and I'm confident we can create something exceptional together.
                            </p>
                            <div style="background: #fafafa; border: 1px solid #e0e0e0; border-radius: 12px; padding: 28px; margin-bottom: 32px;">
                                <h2 style="margin: 0 0 20px; color: #1a1a1a; font-size: 18px; font-weight: 600;">Project Overview</h2>
                                <table width="100%" cellpadding="0" cellspacing="0">
                                    <tr>
                                        <td style="padding: 12px 0; border-bottom: 1px solid #e8f5e9;">
                                            <span style="color: #666; font-size: 14px;">Project Title</span>
                                        </td>
                                        <td style="padding: 12px 0; border-bottom: 1px solid #e8f5e9; text-align: right;">
                                            <span style="color: #1a1a1a; font-weight: 600; font-size: 14px;">${request.subject || 'Custom Project'}</span>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 12px 0; border-bottom: 1px solid #e8f5e9;">
                                            <span style="color: #666; font-size: 14px;">Project Type</span>
                                        </td>
                                        <td style="padding: 12px 0; border-bottom: 1px solid #e8f5e9; text-align: right;">
                                            <span style="color: #1a1a1a; font-weight: 600; font-size: 14px;">${request.request_type.charAt(0).toUpperCase() + request.request_type.slice(1)}</span>
                                        </td>
                                    </tr>
                                    ${deadlineText}
                                    ${priceText}
                                </table>
                                ${request.message ? `
                                <div style="margin-top: 24px; padding-top: 24px; border-top: 1px solid #e8f5e9;">
                                    <p style="margin: 0 0 8px; color: #666; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600;">Your Message</p>
                                    <p style="margin: 0; color: #4a4a4a; font-size: 14px; line-height: 1.6; font-style: italic;">"${request.message}"</p>
                                </div>
                                ` : ''}
                            </div>
                            <div style="background: #e8f5e9; border-left: 4px solid #2e7d32; border-radius: 8px; padding: 20px 24px; margin-bottom: 32px;">
                                <h3 style="margin: 0 0 12px; color: #1a1a1a; font-size: 16px; font-weight: 600;">Next Steps</h3>
                                <p style="margin: 0; color: #4a4a4a; font-size: 14px; line-height: 1.6;">
                                    I'll reach out to you shortly to discuss project details, timeline, and next steps. Feel free to contact me directly if you have any questions or would like to get started right away.
                                </p>
                            </div>
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td align="center" style="padding: 8px 0 32px;">
                                        <a href="${this.config.facebookPageUrl}" style="display: inline-block; background: linear-gradient(135deg, #2e7d32 0%, #43a047 100%); color: #ffffff; padding: 16px 48px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; box-shadow: 0 4px 12px rgba(46,125,50,0.3);">
                                            Let's Connect on Facebook →
                                        </a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="background: #fafafa; padding: 32px 40px; border-top: 1px solid #e0e0e0;">
                            <p style="margin: 0 0 8px; color: #1a1a1a; font-size: 15px; font-weight: 600;">${this.config.fromName}</p>
                            <p style="margin: 0 0 4px; color: #666; font-size: 14px;">Full-Stack Developer & Designer</p>
                            <p style="margin: 0 0 24px;">
                                <a href="mailto:${this.config.fromEmail}" style="color: #2e7d32; text-decoration: none; font-size: 14px;">${this.config.fromEmail}</a>
                            </p>
                            <p style="margin: 0; color: #999; font-size: 12px; line-height: 1.5;">
                                You're receiving this email because you submitted a project request. Reply directly to this email if you have any questions.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;
    },

    /**
     * Generate Negotiation Email HTML - Professional Design
     */
    generateNegotiationHTML(request) {
        const deadlineText = request.deadline
            ? `<tr>
                <td style="padding: 12px 0; border-bottom: 1px solid #fff4e6;">
                    <span style="color: #666; font-size: 14px;">Requested Deadline</span>
                </td>
                <td style="padding: 12px 0; border-bottom: 1px solid #fff4e6; text-align: right;">
                    <span style="color: #1a1a1a; font-weight: 600; font-size: 14px;">${new Date(request.deadline).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </td>
            </tr>`
            : '';
        
        const priceText = request.offered_price
            ? `<tr>
                <td style="padding: 12px 0; border-bottom: 1px solid #fff4e6;">
                    <span style="color: #666; font-size: 14px;">Proposed Budget</span>
                </td>
                <td style="padding: 12px 0; border-bottom: 1px solid #fff4e6; text-align: right;">
                    <span style="color: #f57c00; font-weight: 700; font-size: 16px;">$${parseFloat(request.offered_price).toFixed(2)}</span>
                </td>
            </tr>`
            : '';

        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
                    <tr>
                        <td style="background: linear-gradient(135deg, #f57c00 0%, #ff9800 100%); padding: 48px 40px; text-align: center;">
                            <div style="background: rgba(255,255,255,0.15); width: 80px; height: 80px; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(10px);">
                                <span style="font-size: 48px; line-height: 1;">💬</span>
                            </div>
                            <h1 style="margin: 0; color: #ffffff; font-size: 32px; font-weight: 700; letter-spacing: -0.5px;">Let's Discuss</h1>
                            <p style="margin: 12px 0 0; color: rgba(255,255,255,0.9); font-size: 16px; font-weight: 400;">Your project has potential</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 48px 40px;">
                            <p style="margin: 0 0 24px; color: #1a1a1a; font-size: 16px; line-height: 1.6;">
                                Hello <strong style="color: #f57c00;">${request.name}</strong>,
                            </p>
                            <p style="margin: 0 0 32px; color: #4a4a4a; font-size: 15px; line-height: 1.7;">
                                Thank you for reaching out with your project request. I've reviewed the details and I'm interested in working with you. However, I'd like to discuss a few aspects to ensure we're perfectly aligned and can deliver the best possible results.
                            </p>
                            <div style="background: #fafafa; border: 1px solid #e0e0e0; border-radius: 12px; padding: 28px; margin-bottom: 32px;">
                                <h2 style="margin: 0 0 20px; color: #1a1a1a; font-size: 18px; font-weight: 600;">Project Details</h2>
                                <table width="100%" cellpadding="0" cellspacing="0">
                                    <tr>
                                        <td style="padding: 12px 0; border-bottom: 1px solid #fff4e6;">
                                            <span style="color: #666; font-size: 14px;">Project Title</span>
                                        </td>
                                        <td style="padding: 12px 0; border-bottom: 1px solid #fff4e6; text-align: right;">
                    </td>
                                        <td style="padding: 12px 0; border-bottom: 1px solid #fff4e6; text-align: right;">
                                            <span style="color: #1a1a1a; font-weight: 600; font-size: 14px;">${request.request_type.charAt(0).toUpperCase() + request.request_type.slice(1)}</span>
                                        </td>
                                    </tr>
                                    ${deadlineText}
                                    ${priceText}
                                </table>
                            </div>
                            <div style="background: #fff8e6; border-left: 4px solid #f57c00; border-radius: 8px; padding: 20px 24px; margin-bottom: 32px;">
                                <h3 style="margin: 0 0 16px; color: #1a1a1a; font-size: 16px; font-weight: 600;">What We Should Discuss</h3>
                                <ul style="margin: 0; padding-left: 20px; color: #4a4a4a; font-size: 14px; line-height: 1.8;">
                                    <li style="margin-bottom: 8px;">Project scope and specific requirements</li>
                                    <li style="margin-bottom: 8px;">Timeline expectations and milestones</li>
                                    <li style="margin-bottom: 8px;">Budget considerations and payment terms</li>
                                    <li style="margin-bottom: 0;">Technical specifications and deliverables</li>
                                </ul>
                            </div>
                            <p style="margin: 0 0 32px; color: #4a4a4a; font-size: 15px; line-height: 1.7;">
                                I believe we can create something great together. Let's schedule a time to chat and iron out the details. I'm confident we can find a solution that works perfectly for both of us.
                            </p>
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td align="center" style="padding: 8px 0 32px;">
                                        <a href="${this.config.facebookPageUrl}" style="display: inline-block; background: linear-gradient(135deg, #f57c00 0%, #ff9800 100%); color: #ffffff; padding: 16px 48px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; box-shadow: 0 4px 12px rgba(245,124,0,0.3);">
                                            Start the Conversation →
                                        </a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="background: #fafafa; padding: 32px 40px; border-top: 1px solid #e0e0e0;">
                            <p style="margin: 0 0 8px; color: #1a1a1a; font-size: 15px; font-weight: 600;">${this.config.fromName}</p>
                            <p style="margin: 0 0 4px; color: #666; font-size: 14px;">Full-Stack Developer & Designer</p>
                            <p style="margin: 0 0 24px;">
                                <a href="mailto:${this.config.fromEmail}" style="color: #f57c00; text-decoration: none; font-size: 14px;">${this.config.fromEmail}</a>
                            </p>
                            <p style="margin: 0; color: #999; font-size: 12px; line-height: 1.5;">
                                You're receiving this email because you submitted a project request. Reply directly to this email to continue the discussion.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;
    },

    /**
     * Generate Rejection Email HTML - Professional Design
     */
    generateRejectionHTML(request) {
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
                    <tr>
                        <td style="background: linear-gradient(135deg, #616161 0%, #757575 100%); padding: 48px 40px; text-align: center;">
                            <div style="background: rgba(255,255,255,0.15); width: 80px; height: 80px; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(10px);">
                                <span style="font-size: 48px; line-height: 1;">📬</span>
                            </div>
                            <h1 style="margin: 0; color: #ffffff; font-size: 32px; font-weight: 700; letter-spacing: -0.5px;">Request Update</h1>
                            <p style="margin: 12px 0 0; color: rgba(255,255,255,0.9); font-size: 16px; font-weight: 400;">Thank you for reaching out</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 48px 40px;">
                            <p style="margin: 0 0 24px; color: #1a1a1a; font-size: 16px; line-height: 1.6;">
                                Hello <strong style="color: #616161;">${request.name}</strong>,
                            </p>
                            <p style="margin: 0 0 24px; color: #4a4a4a; font-size: 15px; line-height: 1.7;">
                                Thank you for taking the time to reach out with your project request. I truly appreciate your interest in working together.
                            </p>
                            <p style="margin: 0 0 32px; color: #4a4a4a; font-size: 15px; line-height: 1.7;">
                                After careful consideration, I won't be able to take on this project at this time. This decision is based on current workload constraints and ensuring I can deliver the quality you deserve.
                            </p>
                            <div style="background: #fafafa; border: 1px solid #e0e0e0; border-radius: 12px; padding: 28px; margin-bottom: 32px;">
                                <h2 style="margin: 0 0 20px; color: #1a1a1a; font-size: 18px; font-weight: 600;">Your Request</h2>
                                <table width="100%" cellpadding="0" cellspacing="0">
                                    <tr>
                                        <td style="padding: 12px 0; border-bottom: 1px solid #f5f5f5;">
                                            <span style="color: #666; font-size: 14px;">Project Title</span>
                                        </td>
                                        <td style="padding: 12px 0; border-bottom: 1px solid #f5f5f5; text-align: right;">
                                            <span style="color: #1a1a1a; font-weight: 600; font-size: 14px;">${request.subject || 'Custom Project'}</span>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 12px 0;">
                                            <span style="color: #666; font-size: 14px;">Project Type</span>
                                        </td>
                                        <td style="padding: 12px 0; text-align: right;">
                                            <span style="color: #1a1a1a; font-weight: 600; font-size: 14px;">${request.request_type.charAt(0).toUpperCase() + request.request_type.slice(1)}</span>
                                        </td>
                                    </tr>
                                </table>
                            </div>
                            <div style="background: #f5f5f5; border-left: 4px solid #616161; border-radius: 8px; padding: 20px 24px; margin-bottom: 32px;">
                                <h3 style="margin: 0 0 12px; color: #1a1a1a; font-size: 16px; font-weight: 600;">Moving Forward</h3>
                                <p style="margin: 0; color: #4a4a4a; font-size: 14px; line-height: 1.6;">
                                    While I can't take on this project right now, I encourage you to keep pursuing your vision. Your project deserves attention from someone who can give it their full focus and dedication.
                                </p>
                            </div>
                            <p style="margin: 0 0 32px; color: #4a4a4a; font-size: 15px; line-height: 1.7;">
                                I wish you the best of luck with your project. Feel free to stay connected, and perhaps we can collaborate on something in the future when timing aligns better.
                            </p>
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td align="center" style="padding: 8px 0 32px;">
                                        <a href="${this.config.facebookPageUrl}" style="display: inline-block; background: linear-gradient(135deg, #616161 0%, #757575 100%); color: #ffffff; padding: 16px 48px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; box-shadow: 0 4px 12px rgba(97,97,97,0.3);">
                                            Stay Connected →
                                        </a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="background: #fafafa; padding: 32px 40px; border-top: 1px solid #e0e0e0;">
                            <p style="margin: 0 0 8px; color: #1a1a1a; font-size: 15px; font-weight: 600;">${this.config.fromName}</p>
                            <p style="margin: 0 0 4px; color: #666; font-size: 14px;">Full-Stack Developer & Designer</p>
                            <p style="margin: 0 0 24px;">
                                <a href="mailto:${this.config.fromEmail}" style="color: #616161; text-decoration: none; font-size: 14px;">${this.config.fromEmail}</a>
                            </p>
                            <p style="margin: 0; color: #999; font-size: 12px; line-height: 1.5;">
                                You're receiving this email because you submitted a project request. Feel free to reply if you have any questions.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;
    },

    /**
     * Generate General Email HTML - Professional Design
     */
    generateGeneralHTML(request, customMessage) {
        const message = customMessage || 'Thank you for your request. I will review it and get back to you soon.';
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
                    <tr>
                        <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 48px 40px; text-align: center;">
                            <div style="background: rgba(255,255,255,0.15); width: 80px; height: 80px; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(10px);">
                                <span style="font-size: 48px; line-height: 1;">📧</span>
                            </div>
                            <h1 style="margin: 0; color: #ffffff; font-size: 32px; font-weight: 700; letter-spacing: -0.5px;">Message from Karl</h1>
                            <p style="margin: 12px 0 0; color: rgba(255,255,255,0.9); font-size: 16px; font-weight: 400;">Project update</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 48px 40px;">
                            <p style="margin: 0 0 24px; color: #1a1a1a; font-size: 16px; line-height: 1.6;">
                                Hello <strong style="color: #667eea;">${request.name}</strong>,
                            </p>
                            <div style="background: #f8f9ff; border-left: 4px solid #667eea; border-radius: 8px; padding: 24px; margin-bottom: 32px;">
                                <p style="margin: 0; color: #4a4a4a; font-size: 15px; line-height: 1.7;">
                                    ${message}
                                </p>
                            </div>
                            <p style="margin: 0 0 32px; color: #4a4a4a; font-size: 15px; line-height: 1.7;">
                                If you have any questions or need clarification, feel free to reach out. I'm here to help make your project a success.
                            </p>
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td align="center" style="padding: 8px 0 32px;">
                                        <a href="${this.config.facebookPageUrl}" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; padding: 16px 48px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; box-shadow: 0 4px 12px rgba(102,126,234,0.3);">
                                            Message on Facebook →
                                        </a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="background: #fafafa; padding: 32px 40px; border-top: 1px solid #e0e0e0;">
                            <p style="margin: 0 0 8px; color: #1a1a1a; font-size: 15px; font-weight: 600;">${this.config.fromName}</p>
                            <p style="margin: 0 0 4px; color: #666; font-size: 14px;">Full-Stack Developer & Designer</p>
                            <p style="margin: 0 0 24px;">
                                <a href="mailto:${this.config.fromEmail}" style="color: #667eea; text-decoration: none; font-size: 14px;">${this.config.fromEmail}</a>
                            </p>
                            <p style="margin: 0; color: #999; font-size: 12px; line-height: 1.5;">
                                You're receiving this email because you submitted a project request. Reply directly to this email if you have any questions.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;
    }
};

// Export for browser
if (typeof window !== 'undefined') {
    window.EmailService = EmailService;
}

// Export for Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EmailService;
}

import { MailtrapClient } from 'mailtrap';
import { env } from '../../config/env';

export interface AppointmentEmailData {
  patientName: string;
  patientEmail: string;
  doctorName: string;
  doctorSpecialty: string;
  clinicName: string;
  date: string;
  time: string;
  consultationFee: string;
}

export class EmailService {
  private mailtrapClient: MailtrapClient | null = null;

  constructor() {
    if (env.MAILTRAP_API_TOKEN) {
      // Verifica se MAILTRAP_INBOX_ID existe e é um número válido
      const inboxId = env.MAILTRAP_INBOX_ID ? Number.parseInt(env.MAILTRAP_INBOX_ID, 10) : null;
      const isValidInboxId = inboxId !== null && !Number.isNaN(inboxId) && inboxId > 0;

      // Configura o cliente: se inboxId é válido, usa sandbox mode; caso contrário, usa produção
      const clientConfig: {
        token: string;
        sandbox?: boolean;
        testInboxId?: number;
      } = {
        token: env.MAILTRAP_API_TOKEN,
      };

      if (isValidInboxId) {
        clientConfig.sandbox = true;
        clientConfig.testInboxId = inboxId;
      }

      this.mailtrapClient = new MailtrapClient(clientConfig);
    }
  }

  async sendAppointmentConfirmation(data: AppointmentEmailData): Promise<void> {
    const emailText = `
Olá ${data.patientName},

Seu agendamento foi confirmado com sucesso!

Detalhes da consulta:
- Data: ${data.date}
- Horário: ${data.time}
- Clínica: ${data.clinicName}
- Médico: ${data.doctorName}
- Especialidade: ${data.doctorSpecialty}
- Valor da consulta: ${data.consultationFee}

Aguardamos você!

Atenciosamente,
Equipe ${data.clinicName}
    `.trim();

    const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Confirmação de Agendamento</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px;">
    <h1 style="color: #2c3e50; margin-top: 0;">Olá ${data.patientName}!</h1>
    
    <p style="font-size: 16px;">Seu agendamento foi confirmado com sucesso!</p>
    
    <div style="background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h2 style="color: #2c3e50; margin-top: 0; font-size: 18px;">Detalhes da consulta:</h2>
      <ul style="list-style: none; padding: 0;">
        <li style="margin: 10px 0; padding: 8px 0; border-bottom: 1px solid #eee;">
          <strong>Data:</strong> ${data.date}
        </li>
        <li style="margin: 10px 0; padding: 8px 0; border-bottom: 1px solid #eee;">
          <strong>Horário:</strong> ${data.time}
        </li>
        <li style="margin: 10px 0; padding: 8px 0; border-bottom: 1px solid #eee;">
          <strong>Clínica:</strong> ${data.clinicName}
        </li>
        <li style="margin: 10px 0; padding: 8px 0; border-bottom: 1px solid #eee;">
          <strong>Médico:</strong> ${data.doctorName}
        </li>
        <li style="margin: 10px 0; padding: 8px 0; border-bottom: 1px solid #eee;">
          <strong>Especialidade:</strong> ${data.doctorSpecialty}
        </li>
        <li style="margin: 10px 0; padding: 8px 0;">
          <strong>Valor da consulta:</strong> ${data.consultationFee}
        </li>
      </ul>
    </div>
    
    <p style="font-size: 16px; margin-top: 20px;">Aguardamos você!</p>
    
    <p style="margin-top: 30px; color: #7f8c8d;">
      Atenciosamente,<br>
      <strong>Equipe ${data.clinicName}</strong>
    </p>
  </div>
</body>
</html>
    `.trim();

    // Se o Mailtrap estiver configurado, envia via API
    if (this.mailtrapClient && env.MAILTRAP_SENDER_EMAIL) {
      try {
        await this.mailtrapClient.send({
          from: {
            name: env.MAILTRAP_SENDER_NAME,
            email: env.MAILTRAP_SENDER_EMAIL,
          },
          to: [
            {
              email: data.patientEmail,
              name: data.patientName,
            },
          ],
          subject: `Confirmação de Agendamento - ${data.clinicName}`,
          text: emailText,
          html: emailHtml,
          category: 'appointment_confirmation',
        });

        console.log(`✅ Email enviado com sucesso para: ${data.patientEmail}`);
      } catch (error) {
        console.error('❌ Erro ao enviar email via Mailtrap:', error);
        // Fallback para console.log se o envio falhar
        this.logEmailToConsole(data, emailText);
      }
    } else {
      // Fallback para console.log se Mailtrap não estiver configurado
      console.warn('⚠️ Mailtrap não configurado. Usando fallback para console.');
      this.logEmailToConsole(data, emailText);
    }
  }

  private logEmailToConsole(data: AppointmentEmailData, emailContent: string): void {
    console.log('📧 Email de confirmação de agendamento:');
    console.log('==========================================');
    console.log(`Para: ${data.patientEmail}`);
    console.log(`Assunto: Confirmação de Agendamento - ${data.clinicName}`);
    console.log('------------------------------------------');
    console.log(emailContent);
    console.log('==========================================');
  }
}

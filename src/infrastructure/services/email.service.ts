// import { env } from '../../config/env';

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
  async sendAppointmentConfirmation(data: AppointmentEmailData): Promise<void> {
    // Por enquanto, apenas log. Em produção, integrar com serviço de email real
    // Como Mailtrap, SendGrid, AWS SES, etc.

    const emailContent = `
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
    `;

    console.log('📧 Email de confirmação de agendamento:');
    console.log('==========================================');
    console.log(`Para: ${data.patientEmail}`);
    console.log(`Assunto: Confirmação de Agendamento - ${data.clinicName}`);
    console.log('------------------------------------------');
    console.log(emailContent);
    console.log('==========================================');
  }
}

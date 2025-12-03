export class Patient {
  constructor(
    public id: string,
    public fullName: string,
    public email: string,
    public phone: string,
    public createdAt: Date,
    public updatedAt: Date
  ) {}

  static fromPrisma(data: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    createdAt: Date;
    updatedAt: Date;
  }): Patient {
    return new Patient(
      data.id,
      data.fullName,
      data.email,
      data.phone,
      data.createdAt,
      data.updatedAt
    );
  }
}


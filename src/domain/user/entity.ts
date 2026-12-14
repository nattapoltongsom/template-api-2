export class User {
  protected _id!: number;
  private _name: string;
  private _lastname: string;
  private _email: string;
  private _created_at: Date;

  constructor(name: string, lastname: string, email: string) {
    this._name = name;
    this._lastname = lastname;
    this._email = email;
    this._created_at = new Date();
  }

  public getId(): number {
    return this._id;
  }

  public setId(id: number): void {
    this._id = id;
  }

  public getName(): string {
    return this._name;
  }

  public getLastname(): string {
    return this._lastname;
  }

  public getEmail(): string {
    return this._email;
  }

  public getCreatedAt(): Date {
    return this._created_at;
  }

  public setCreatedAt(createdAt: Date): void {
    this._created_at = createdAt;
  }
}

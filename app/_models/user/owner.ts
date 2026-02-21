import { Association } from "../association";
import { Copy } from "../copy";
import { User } from "../user";

export class Owner extends User {
  public static readableSlug: string = 'owners';

  public async copies(): Promise<Association<Owner, Copy>> {
    return new Association<Owner, Copy>(this, Copy.readableSlug);
  }
}
import { cookies } from "next/headers";
import { Model, ModelAttributes } from "./model";
import { get as getSession } from "../lib/session";
import { isUndefined } from "lodash";
import { Copy } from "./copy";
import { Association } from "./association";
import { Owner } from "./user/owner";

export class User extends Model {
  public static readableSlug: string = 'users';
  protected static _current: User | undefined;

  constructor(attributes: Partial<User>) {
    super(attributes);
  }

  public static async current(): Promise<User | undefined> {
    if (isUndefined(this._current)) {
      const session = await getSession();
      const userAttributes = session?.user;
      console.log(userAttributes);
      if (!userAttributes) {
        return this._current;
      }

      this._current = new User(userAttributes);
    }
    console.log("Current User:", this._current);
    return this._current;
  }

  public async copies(): Promise<Association<User, Copy>> {
    return new Association<User, Copy>(this, Copy.readableSlug);
  }
}
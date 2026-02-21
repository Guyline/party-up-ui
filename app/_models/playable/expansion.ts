import { Game } from "./game";
import { ModelId } from "../model";
import { Playable } from "../playable";

export class Expansion extends Playable {
  public static readableSlug: string = 'expansions';

  protected _expandables: Map<ModelId, Game | Expansion> = new Map<ModelId, Game | Expansion>();

  get expandables(): (Game | Expansion)[] {
    return Array.from(this._expandables.values());
  }

  /**
   * Add expandable to record's expandables
   * Also adds record to expandable's expansions
   * @param {Game | Expansion} expandable 
   * @returns {(Game | Expansion)[]}
   */
  public addExpandable(expandable: Game | Expansion): (Game | Expansion)[] {
    const expandableId = expandable.id as ModelId;
    if (!this._expandables.has(expandableId)) {
      this._expandables.set(expandableId, expandable);
      expandable.addExpansion(this);
    }

    return this.expandables;
  }

  /**
   * Removes expandable from record's expandables
   * Also removes record from expandable's expansions
   * @param {Game | Expansion} expandable 
   * @returns {(Game | Expansion)[]}
   */
  public removeExpandable(expandable: Game | Expansion): (Game | Expansion)[] {
    const expandableId = expandable.id as ModelId;
    if (this._expandables.has(expandableId)) {
      this._expandables.delete(expandableId);
      expandable.removeExpansion(this);
    }

    return this.expandables;
  }
}
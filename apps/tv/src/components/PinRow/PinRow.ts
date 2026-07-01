import { Lightning } from "@lightningjs/sdk";
import { PinBox } from "./PinBox/PinBox";

const PIN_GAP = 24;
const PIN_W = 128;

export class PinRow extends Lightning.Component {
  private _focusIndex = 0;
  static readonly PIN_LENGTH = 5;
  static override _template() {
    const children: Record<string, object> = {};
    for (let i = 0; i < this.PIN_LENGTH; i++) {
      children[`PinBox_${i}`] = {
        type: PinBox,
        x: i * (PIN_W + PIN_GAP),
        y: 0,
      };
    }
    return {
      w: this.PIN_LENGTH * PIN_W + (this.PIN_LENGTH - 1) * PIN_GAP,
      h: 160,
      ...children,
    };
  }

  private _box(i: number): PinBox {
    return this.tag(`PinBox_${i}`) as PinBox;
  }

  receiveFocus(startIndex = 0) {
    this._focusIndex = Math.max(0, Math.min(PinRow.PIN_LENGTH - 1, startIndex));
    this._updateHighlight();
    this._refocus();
  }

  writeToBox(index: number, char: string) {
    const box = this._box(index);
    box.setValue(char);
    box.setPendingOverwrite(false);
  }

  clearBox(index: number) {
    this._box(index).setValue("");
  }

  getValue(i: number) {
    return this._box(i).getValue();
  }

  getAllValues(): string {
    return Array.from({ length: PinRow.PIN_LENGTH }, (_, i) =>
      this._box(i).getValue()
    ).join("");
  }

  private _updateHighlight() {
    for (let i = 0; i < PinRow.PIN_LENGTH; i++) {
      const box = this._box(i);
      const focused = i === this._focusIndex;
      box.setSelected(focused);
    }
  }

  setPendingOverwrite(index: number, pending: boolean) {
    this._box(index).setPendingOverwrite(pending);
  }

  private _clearHighlight() {
    for (let i = 0; i < PinRow.PIN_LENGTH; i++) {
      this._box(i).setSelected(false);
    }
  }

  override _getFocused(): Lightning.Component {
    return this;
  }

  override _handleLeft(): boolean {
    if (this._focusIndex > 0) {
      this._box(this._focusIndex).setSelected(false);
      this._focusIndex--;
      this._box(this._focusIndex).setSelected(true);
      return true;
    }

    return true;
  }

  override _handleRight(): boolean {
    if (this._focusIndex < PinRow.PIN_LENGTH - 1) {
      this._box(this._focusIndex).setSelected(false);
      this._focusIndex++;
      this._box(this._focusIndex).setSelected(true);
      return true;
    }

    this._clearHighlight();
    this.signal("pinFocusLeft");
    return false;
  }

  override _handleEnter(): boolean {
    const idx = this._focusIndex;
    this._clearHighlight();
    this.signal("pinSelected", idx);
    return true;
  }

  override _handleBack(): boolean {
    this._clearHighlight();
    this.signal("pinFocusLeft");
    return true;
  }
}

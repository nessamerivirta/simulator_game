export interface DialogueChoice {
  label: string;
  detail?: string;
  choose: () => void;
}

interface Conversation {
  name: string;
  dialogue: readonly string[];
  choices?: readonly DialogueChoice[];
}

export class Dialogue {
  private readonly panel = document.querySelector<HTMLElement>('#dialogue')!;
  private readonly speaker = document.querySelector<HTMLElement>('#speaker')!;
  private readonly line = document.querySelector<HTMLElement>('#line')!;
  private readonly lineNumber = document.querySelector<HTMLElement>('#line-number')!;
  private readonly instruction = document.querySelector<HTMLElement>('#continue')!;
  private readonly options = document.querySelector<HTMLElement>('#dialogue-options')!;
  private conversation?: Conversation;
  private index = 0;

  get isOpen() {
    return this.conversation !== undefined;
  }

  open(conversation: Conversation) {
    if (conversation.dialogue.length === 0) return;
    this.conversation = conversation;
    this.index = 0;
    this.panel.hidden = false;
    this.render(conversation);
  }

  advance() {
    if (!this.conversation) return;
    this.index += 1;
    if (this.index >= this.conversation.dialogue.length) this.close();
    else this.render(this.conversation);
  }

  select(index: number) {
    const choice = this.conversation?.choices?.[index];
    if (!choice) return false;
    choice.choose();
    return true;
  }

  close() {
    this.conversation = undefined;
    this.panel.hidden = true;
    this.options.replaceChildren();
  }

  private render(conversation: Conversation) {
    this.speaker.textContent = conversation.name;
    this.line.textContent = conversation.dialogue[this.index];
    this.lineNumber.textContent = `${this.index + 1} / ${conversation.dialogue.length}`;
    const advance = this.index + 1 === conversation.dialogue.length ? '[E] Close' : '[E] Continue';
    this.instruction.textContent = conversation.choices?.length
      ? `${advance} · Press a number or click to choose`
      : advance;
    this.options.replaceChildren();
    for (const [index, choice] of (conversation.choices ?? []).entries()) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = `${index + 1}. ${choice.label}`;
      if (choice.detail) {
        const detail = document.createElement('span');
        detail.className = 'choice-detail';
        detail.textContent = choice.detail;
        button.append(detail);
      }
      button.addEventListener('click', () => this.select(index));
      this.options.append(button);
    }
  }
}

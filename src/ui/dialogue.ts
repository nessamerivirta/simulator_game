interface Conversation {
  name: string;
  dialogue: readonly string[];
}

export class Dialogue {
  private readonly panel = document.querySelector<HTMLElement>('#dialogue')!;
  private readonly speaker = document.querySelector<HTMLElement>('#speaker')!;
  private readonly line = document.querySelector<HTMLElement>('#line')!;
  private readonly lineNumber = document.querySelector<HTMLElement>('#line-number')!;
  private readonly instruction = document.querySelector<HTMLElement>('#continue')!;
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

  close() {
    this.conversation = undefined;
    this.panel.hidden = true;
  }

  private render(conversation: Conversation) {
    this.speaker.textContent = conversation.name;
    this.line.textContent = conversation.dialogue[this.index];
    this.lineNumber.textContent = `${this.index + 1} / ${conversation.dialogue.length}`;
    this.instruction.textContent = this.index + 1 === conversation.dialogue.length ? '[E] Close' : '[E] Continue';
  }
}

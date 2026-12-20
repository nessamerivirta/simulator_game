export class Hud {
  private readonly health = document.querySelector<HTMLProgressElement>('#health')!;
  private readonly value = document.querySelector<HTMLElement>('#health-value')!;
  private readonly location = document.querySelector<HTMLElement>('#location-name')!;
  private readonly prompt = document.querySelector<HTMLElement>('#prompt')!;

  private readonly damage = document.querySelector<HTMLElement>('#damage-edge')!;
  private readonly feedback = document.querySelector<HTMLElement>('#field-feedback')!;
  private feedbackTimer?: number;
  private locationTimer?: number;
  private nearby?: string;

  setLocation(name: string) {
    const region = this.location.parentElement!;
    window.clearTimeout(this.locationTimer);
    region.hidden = true;
    this.location.textContent = name;
    // Restart the fade even when crossing two boundaries in quick succession.
    void region.offsetWidth;
    region.hidden = false;
    this.locationTimer = window.setTimeout(() => { region.hidden = true; }, 3200);
  }

  signal(text: string) {
    window.clearTimeout(this.feedbackTimer);
    this.feedback.textContent = text;
    this.feedback.hidden = false;
    this.feedbackTimer = window.setTimeout(() => { this.feedback.hidden = true; }, 2300);
  }

  hit() {
    this.damage.classList.remove('hit');
    void this.damage.offsetWidth;
    this.damage.classList.add('hit');
  }

  setHealth(health: number, maxHealth: number) {
    this.health.max = maxHealth;
    this.health.value = health;
    this.value.textContent = `${health} / ${maxHealth}`;
  }

  setNearby(name?: string, verb = 'Talk to') {
    if (this.nearby === name) return;
    this.nearby = name;
    this.prompt.hidden = !name;
    if (name) this.prompt.textContent = `[E] ${verb} ${name}`;
  }
}

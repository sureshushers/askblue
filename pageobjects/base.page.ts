import { test, expect, type Locator, type Page } from "@playwright/test";

/**
 * Common actions for every page object and section. Each action runs as a named
 * test step - "User clicks on the "Next" button", "User selects the "Self + One"
 * radio button" - so the HTML report and trace read like the manual test steps.
 *
 * The element's name and type come from its locator (getByRole/getByText/getByLabel...).
 * For a locator without a readable name, pass `name`, or give the locator one with
 * `.describe('ZIP Code field')`.
 */
export abstract class BasePage {

    constructor(public readonly page: Page) {}

    /** Clicks a button, link, tab, radio or checkbox; the step wording follows the element type. */
    click(target: Locator, name?: string) { return click(target, name); }

    /** Selects a radio button and checks it is now selected. */
    selectRadio(target: Locator, name?: string) { return selectRadio(target, name); }

    /** Ticks a checkbox (no-op if it is already ticked). */
    check(target: Locator, name?: string) { return check(target, name); }

    /** Clears a checkbox (no-op if it is already clear). */
    uncheck(target: Locator, name?: string) { return uncheck(target, name); }

    /** Replaces the field's value with `value`. Use `secret` for values that must not appear in reports. */
    typeText(target: Locator, value: string, options: { name?: string; secret?: boolean } = {}) { return typeText(target, value, options); }

    /** Picks an option from a <select> dropdown by its visible label. */
    selectOption(target: Locator, option: string, name?: string) { return selectOption(target, option, name); }

    /** Presses a key on the element, e.g. "Enter" or "Tab". */
    press(target: Locator, key: string, name?: string) { return press(target, key, name); }

    /** Presses a key on whatever has focus, e.g. "Tab" to move focus. */
    pressKey(key: string) { return pressKey(this.page, key); }
}

/*
 * The same actions as standalone functions, for tests that act on a locator built
 * in the test itself rather than on a page object, e.g. `await click(modal.getByRole('button', { name: 'Submit' }))`.
 */

export async function click(target: Locator, name?: string) {
    const el = describeElement(target, name);
    const verb = el.role === 'radio' ? 'selects' : 'clicks on';
    await test.step(`User ${verb} ${el.text}`, () => target.click(), { box: true });
}

export async function selectRadio(target: Locator, name?: string) {
    await test.step(`User selects ${describeElement(target, name, 'radio').text}`, async () => {
        await target.check();
        await expect(target).toBeChecked();
    }, { box: true });
}

export async function check(target: Locator, name?: string) {
    await test.step(`User checks ${describeElement(target, name, 'checkbox').text}`, () => target.check(), { box: true });
}

export async function uncheck(target: Locator, name?: string) {
    await test.step(`User unchecks ${describeElement(target, name, 'checkbox').text}`, () => target.uncheck(), { box: true });
}

export async function typeText(target: Locator, value: string, options: { name?: string; secret?: boolean } = {}) {
    const shown = options.secret ? '******' : `"${value}"`;
    await test.step(`User types ${shown} into ${describeElement(target, options.name, 'textbox').text}`, () => target.fill(value), { box: true });
}

export async function selectOption(target: Locator, option: string, name?: string) {
    await test.step(`User selects "${option}" from ${describeElement(target, name, 'combobox').text}`, () => target.selectOption({ label: option }), { box: true });
}

export async function press(target: Locator, key: string, name?: string) {
    await test.step(`User presses "${key}" on ${describeElement(target, name).text}`, () => target.press(key), { box: true });
}

export async function pressKey(page: Page, key: string) {
    await test.step(`User presses the "${key}" key`, () => page.keyboard.press(key), { box: true });
}

const roleWords: Record<string, string> = {
    button: 'button', link: 'link', radio: 'radio button', checkbox: 'checkbox', textbox: 'field',
    searchbox: 'search field', combobox: 'dropdown', tab: 'tab', menuitem: 'menu item', option: 'option',
    switch: 'switch', heading: 'heading', img: 'image', listitem: 'list item', group: 'group',
};

/**
 * Turns a locator into "the "Next" button" / "the "Self + One" radio button".
 * Uses the locator's own description when set (.describe()), otherwise the last
 * getByRole/getByText/getByLabel... in its selector (the first alternative of an .or()).
 */
export function describeElement(target: Locator, name?: string, fallbackRole?: string): { role?: string; text: string } {
    const described = target.description();
    if (name || described) {
        const label = (name ?? described)!;
        return { role: fallbackRole, text: /^(the|a|an) /i.test(label) ? label : `the "${label}"${fallbackRole ? ` ${roleWords[fallbackRole]}` : ''}` };
    }

    const selector = String(target).split('.or(')[0];
    const calls = [...selector.matchAll(/getBy(Role|Text|Label|Placeholder|AltText|Title|TestId)\(([^)]*)\)/g)];
    const last = calls[calls.length - 1];
    if (!last) return { role: fallbackRole, text: fallbackRole ? `the ${roleWords[fallbackRole]}` : `the element (${selector})` };

    const [, kind, args] = last;
    const quoted = (s: string) => s.match(/^\s*'((?:\\'|[^'])*)'/)?.[1] ?? s.match(/^\s*\/(.*)\/[a-z]*/)?.[1];
    if (kind === 'Role') {
        const role = quoted(args) ?? fallbackRole;
        const accessibleName = args.match(/name:\s*('(?:\\'|[^'])*'|\/.*?\/[a-z]*)/)?.[1];
        const label = accessibleName ? quoted(accessibleName) : undefined;
        const roleWord = role ? roleWords[role] ?? role : 'element';
        return { role, text: label ? `the "${label.replace(/\\'/g, "'")}" ${roleWord}` : `the ${roleWord}` };
    }
    const label = quoted(args)?.replace(/\\'/g, "'") ?? args;
    const suffix = fallbackRole ? ` ${roleWords[fallbackRole]}` : kind === 'Label' || kind === 'Placeholder' ? ' field' : '';
    return { role: fallbackRole, text: `"${label}"${suffix}` };
}

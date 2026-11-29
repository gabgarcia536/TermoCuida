import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.env.TERMOCUIDA_URL || 'https://termocuida.vercel.app';
const browser = await chromium.launch({ headless: true });
const failures = [];
try {
  for (const width of [390, 850, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 850 } });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    try {
      const nav = async (name) => {
        if (width <= 900) await page.getByRole('button', { name: 'Abrir menu de navegação' }).click();
        await page.getByRole('button', { name }).click();
      };
      const checkOverflow = async (screen) => {
        const size = await page.evaluate(() => ({ actual: document.documentElement.scrollWidth, viewport: window.innerWidth }));
        assert.ok(size.actual <= size.viewport + 2, screen + ' overflow horizontal: ' + JSON.stringify(size));
      };
      await page.goto(base, { waitUntil: 'domcontentloaded' });
      await page.locator('#input-busca-municipio').waitFor();
      await page.locator('#input-busca-municipio').fill('Nilópolis');
      await page.getByRole('button', { name: /Nilópolis/ }).click({ timeout: 30000 });
      await page.getByText(/A621.*VILA MILITAR/i).first().waitFor({ timeout: 30000 });
      await checkOverflow('Município');
      await nav(/2\. Monitoramento/);
      await page.getByText(/^[1-7] de 7 dias$/).waitFor({ timeout: 30000 });
      await checkOverflow('Monitoramento');
      await nav(/3\. População Idosa/);
      await page.getByText('29.542', { exact: true }).first().waitFor({ timeout: 30000 });
      await checkOverflow('População');
      await nav(/4\. Cuidados/);
      await page.getByRole('button', { name: 'Ver referências' }).waitFor();
      await checkOverflow('Cuidados');
      await page.getByRole('button', { name: 'Ver referências' }).click();
      await page.getByRole('heading', { name: 'Base bibliográfica e fontes de saúde' }).waitFor();
      await checkOverflow('Referências');
      await nav(/5\. Modo Cuidador/);
      await page.getByRole('checkbox').first().check();
      await page.reload({ waitUntil: 'domcontentloaded' });
      await nav(/5\. Modo Cuidador/);
      assert.ok(await page.getByRole('checkbox').first().isChecked(), 'Checklist não persistiu');
      await checkOverflow('Checklist');
      await nav(/6\. Histórico Anual/);
      await page.getByRole('heading', { name: /Rio de Janeiro|Nilópolis/ }).first().waitFor({ timeout: 30000 });
      await checkOverflow('Histórico');
      await page.getByRole('button', { name: 'Ativar modo escuro' }).click();
      assert.ok(await page.locator('body.dark').count(), 'Tema escuro não aplicado');
      const tamanhoInicial = await page.locator('html').evaluate(el => parseFloat(getComputedStyle(el).fontSize));
      await page.getByRole('button', { name: 'Ajustar tamanho da fonte para leitura confortável' }).click();
      assert.ok(await page.locator('html').evaluate(el => parseFloat(getComputedStyle(el).fontSize)) > tamanhoInicial, 'O texto não aumentou');
      await page.keyboard.press('Tab');
      assert.ok(await page.evaluate(() => document.activeElement && document.activeElement !== document.body), 'Foco de teclado não encontrado');
      assert.deepEqual(errors, [], 'Erros JavaScript');
      console.log('PASS viewport ' + width + 'px');
    } catch (e) {
      failures.push(width + 'px: ' + e.message);
      console.error('FAIL viewport ' + width + 'px: ' + e.message);
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
assert.deepEqual(failures, [], 'Falhas de interface');

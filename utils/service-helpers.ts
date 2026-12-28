export interface PrestationDomain {
  titre: string;
  items: string[];
}

export function parseLegacyServiceDescription(raw?: string): { intro: string; domains: PrestationDomain[] } {
  if (!raw) return { intro: '', domains: [] };

  let intro = '';
  let details = '';

  const parts = raw.split(/nos\s+prestations/i);
  if (parts.length > 1) {
    intro = parts[0].trim();
    details = parts.slice(1).join('Nos prestations').trim();
  } else {
    // Si pas de mot-clé "Nos prestations", chercher si des puces existent
    const hasBullets = /[•\-\*✔]/.test(raw);
    if (hasBullets) {
      const paragraphs = raw.split(/\n\s*\n/);
      if (paragraphs.length > 1 && !/[•\-\*✔]/.test(paragraphs[0])) {
        intro = paragraphs[0].trim();
        details = paragraphs.slice(1).join('\n\n').trim();
      } else {
        details = raw.trim();
      }
    } else {
      intro = raw.trim();
    }
  }

  if (!details) {
    return { intro, domains: [] };
  }

  const lines = details.split('\n').map(l => l.trim()).filter(Boolean);
  const domains: PrestationDomain[] = [];
  let currentDomain: PrestationDomain | null = null;

  for (const line of lines) {
    const isBullet = line.startsWith('•') || line.startsWith('-') || line.startsWith('*') || line.startsWith('✔');
    if (isBullet) {
      const cleanItem = line.replace(/^[•\-\*✔]\s*/, '').trim();
      if (!currentDomain) {
        currentDomain = { titre: "Domaine d'intervention", items: [] };
        domains.push(currentDomain);
      }
      currentDomain.items.push(cleanItem);
    } else {
      currentDomain = { titre: line, items: [] };
      domains.push(currentDomain);
    }
  }

  return { intro, domains };
}

export function compileServiceDescription(intro: string, domains: PrestationDomain[]): string {
  let result = (intro || '').trim();
  if (domains && domains.length > 0) {
    result += '\n\nNos prestations';
    domains.forEach(d => {
      if (d.titre && d.titre.trim()) {
        result += '\n\n' + d.titre.trim();
      }
      if (d.items && d.items.length > 0) {
        result += '\n';
        d.items.forEach(item => {
          if (item && item.trim()) {
            result += '• ' + item.trim() + '\n';
          }
        });
      }
    });
  }
  return result.trim();
}

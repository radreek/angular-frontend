import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { marked, Renderer, Tokens } from 'marked';
@Pipe({
  name: 'replaceWithCitation',
})
export class ReplaceWithCitationPipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) {
    const renderer = new Renderer();

    // Override link rendering
    renderer.link = ({ href, title, text }) => {
      const titleAttr = title ? ` title="${title}"` : '';
      return `<a target="_blank" class="font-medium text-primary-600 dark:text-primary-500 hover:underline" href="${href}"${titleAttr}>${text}</a>`;
    };
    // ✅ Proper handling of table tokens using marked.parser
    renderer.table = (token: Tokens.Table): string => {
      const headerHtml = `<tr>${token.header
        .map(
          (cell) =>
            `<th class="px-4 py-2 whitespace-nowrap border-b border-gray-300 dark:border-gray-700">${marked.parseInline(cell.text)}</th>`,
        )
        .join('')}</tr>`;

      const rowsHtml = token.rows
        .map((row) => {
          const rowHtml = row
            .map(
              (cell) =>
                `<td class="px-4 py-2 whitespace-nowrap border-b border-gray-300 dark:border-gray-700">${marked.parseInline(cell.text)}</td>`,
            )
            .join('');
          return `<tr class="hover:bg-primary-50 dark:hover:bg-gray-700 transition">${rowHtml}</tr>`;
        })
        .join('');

      return `
    <div class="w-full overflow-auto max-h-[30vh] dark:bg-gray-900 dark:text-gray-100 mt-4 mb-4">
      <table class="min-w-max w-full text-sm text-left border border-gray-300 dark:border-gray-700 table-auto">
        <thead class="bg-gray-200 dark:bg-gray-600 sticky top-0 z-10 cursor-auto">${headerHtml}</thead>
        <tbody class="bg-white dark:bg-gray-900 cursor-auto">${rowsHtml}</tbody>
      </table>
    </div>
  `;
    };

    marked.use({ renderer });
  }

  transform(value: string, citations: any[]) {
    var temp = value;
    if(temp == null || typeof temp == 'undefined') 
    return '';
    temp = value.replace(/<<<<(\d+)>>>>/g, (match, p1: number) => {
      const filtered = citations.filter(item => item.source_number == p1);
      if(filtered[0]){
      return `<div class='citation-badge' title='${filtered[0]?.citation_num+". "+filtered[0]?.name}' data-index="${filtered[0]?.citation_num}">${filtered[0]?.citation_num}</div>`;
      }else{
        return `<div class='citation-badge' data-index="${p1}">${p1}</div>`;
      }
    });
    
    return marked(temp);
  }
}

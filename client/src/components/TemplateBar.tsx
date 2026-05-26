import type { PlanTemplate } from '../types';

interface TemplateBarProps {
  templates: PlanTemplate[];
  onUseTemplate: (template: PlanTemplate) => void;
  onCreateBlank: () => void;
}

export function TemplateBar({ templates, onUseTemplate, onCreateBlank }: TemplateBarProps) {
  return (
    <section className="template-bar">
      <button className="primary-button" type="button" onClick={onCreateBlank}>新建计划</button>
      {templates.map((template) => (
        <button type="button" key={template.id} onClick={() => onUseTemplate(template)}>
          {template.name}
        </button>
      ))}
    </section>
  );
}

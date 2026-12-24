export type TemplateCategory =
  | "Blog & SEO"
  | "Marketing"
  | "Business"
  | "Email"
  | "Social Media";

export type TemplateContentType =
  | "Blog Post"
  | "Essay"
  | "Social Media Post"
  | "Product Description";

export type TemplateTone =
  | "Professional"
  | "Friendly"
  | "Persuasive"
  | "Academic"
  | "Creative";

export type TemplateLength = "Short" | "Medium" | "Long";

export type TemplateAudience =
  | "Beginners"
  | "Students"
  | "Professionals"
  | "General Readers";

export interface Template {
  id: string;
  title: string;
  description: string;
  topic: string;
  contentType: TemplateContentType;
  tone: TemplateTone;
  length: TemplateLength;
  audience: TemplateAudience;
  category: TemplateCategory;
  featured?: boolean;
}

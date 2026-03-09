// Pre-generate PDF forms using Reducto API and jsPDF
// Run with: npx tsx scripts/generate-forms.ts

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

// Get directory paths for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

// Load .env file
function loadEnv() {
  const envPath = path.join(projectRoot, '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    envContent.split('\n').forEach(line => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, ...valueParts] = trimmed.split('=');
        const value = valueParts.join('=');
        if (key && value !== undefined) {
          process.env[key.trim()] = value.trim();
        }
      }
    });
    console.log('Loaded environment from .env\n');
  } else {
    console.log('No .env file found, using existing environment variables\n');
  }
}

// Form type definitions
interface ReductoForm {
  type: 'reducto';
  id: string;
  template: string;
  output: string;
  getInstructions: () => string;
}

interface GeneratorForm {
  type: 'generator';
  id: string;
  output: string;
  generate: () => Promise<Blob>;
}

type FormConfig = ReductoForm | GeneratorForm;

// Signature instructions to append to prior year forms
const SIGNATURE_INFO = `

## Signatures Section
This is a SIGNED and APPROVED certification. Add the following signatures in italic/script style:

### Tenant Signatures
- Head of Household Signature: "Riccardo Garcia"
- Spouse/Co-Head Signature: "Maria Garcia"

### Owner/Agent Signature
- Owner/Agent Signature: "J. Smith, Compliance Manager"
`;

async function main() {
  // Load env first
  loadEnv();

  // Now import modules that depend on env vars
  const { uploadDocument, editDocument } = await import('../src/services/reducto-node');
  const {
    generateTICInstructions,
    generateQuestionnaireInstructions,
    generateGiftAffidavitInstructions,
    generateAssetCertInstructions,
  } = await import('../src/data/forms/reducto-generators');
  const { garciaHouseholdData } = await import('../src/data/forms/form-types');
  // Import jsPDF generators directly to avoid loading browser-only reducto imports
  const { generatePaystubForm } = await import('../src/data/forms/form-generators/paystub-generator');
  const { generateSSALetterForm } = await import('../src/data/forms/form-generators/ssa-letter-generator');
  const { priorYear2024, priorYear2023, priorYear2022 } = await import('../src/data/forms/prior-years-data');

  // Form configurations - Reducto-based forms (template filling)
  const REDUCTO_FORMS: ReductoForm[] = [
    // Current year forms
    {
      type: 'reducto',
      id: 'tic',
      template: 'Tenant-Income-Certification-rev-9-2024 (1).pdf',
      output: 'tic-filled.pdf',
      getInstructions: () => generateTICInstructions(garciaHouseholdData),
    },
    {
      type: 'reducto',
      id: 'questionnaire',
      template: 'Household-Eligibilty-Questionnaire-2024.pdf',
      output: 'questionnaire-filled.pdf',
      getInstructions: () => generateQuestionnaireInstructions(garciaHouseholdData),
    },
    {
      type: 'reducto',
      id: 'gift-affidavit',
      template: 'Gift-Income-Verification-2024.pdf',
      output: 'gift-affidavit-filled.pdf',
      getInstructions: () => generateGiftAffidavitInstructions(garciaHouseholdData, 'inc-3'),
    },
    {
      type: 'reducto',
      id: 'asset-cert',
      template: 'Under-5000-Asset-Certification.pdf',
      output: 'asset-cert-filled.pdf',
      getInstructions: () => generateAssetCertInstructions(garciaHouseholdData),
    },
    // Prior year TIC forms
    {
      type: 'reducto',
      id: 'prior-tic-2024',
      template: 'Tenant-Income-Certification-rev-9-2024 (1).pdf',
      output: 'prior-tic-2024-filled.pdf',
      getInstructions: () => generateTICInstructions(priorYear2024.householdData) + SIGNATURE_INFO + `\n- Signature Date: ${priorYear2024.signatureDate}`,
    },
    {
      type: 'reducto',
      id: 'prior-tic-2023',
      template: 'Tenant-Income-Certification-rev-9-2024 (1).pdf',
      output: 'prior-tic-2023-filled.pdf',
      getInstructions: () => generateTICInstructions(priorYear2023.householdData) + SIGNATURE_INFO + `\n- Signature Date: ${priorYear2023.signatureDate}`,
    },
    {
      type: 'reducto',
      id: 'prior-tic-2022',
      template: 'Tenant-Income-Certification-rev-9-2024 (1).pdf',
      output: 'prior-tic-2022-filled.pdf',
      getInstructions: () => generateTICInstructions(priorYear2022.householdData) + SIGNATURE_INFO + `\n- Signature Date: ${priorYear2022.signatureDate}`,
    },
    // Prior year Questionnaire forms
    {
      type: 'reducto',
      id: 'prior-questionnaire-2024',
      template: 'Household-Eligibilty-Questionnaire-2024.pdf',
      output: 'prior-questionnaire-2024-filled.pdf',
      getInstructions: () => generateQuestionnaireInstructions(priorYear2024.householdData) + SIGNATURE_INFO + `\n- Signature Date: ${priorYear2024.signatureDate}`,
    },
    {
      type: 'reducto',
      id: 'prior-questionnaire-2023',
      template: 'Household-Eligibilty-Questionnaire-2024.pdf',
      output: 'prior-questionnaire-2023-filled.pdf',
      getInstructions: () => generateQuestionnaireInstructions(priorYear2023.householdData) + SIGNATURE_INFO + `\n- Signature Date: ${priorYear2023.signatureDate}`,
    },
    {
      type: 'reducto',
      id: 'prior-questionnaire-2022',
      template: 'Household-Eligibilty-Questionnaire-2024.pdf',
      output: 'prior-questionnaire-2022-filled.pdf',
      getInstructions: () => generateQuestionnaireInstructions(priorYear2022.householdData) + SIGNATURE_INFO + `\n- Signature Date: ${priorYear2022.signatureDate}`,
    },
  ];

  // jsPDF-based forms (generated from scratch)
  const GENERATOR_FORMS: GeneratorForm[] = [
    {
      type: 'generator',
      id: 'paystub-1',
      output: 'paystub-1-filled.pdf',
      generate: () => generatePaystubForm(garciaHouseholdData, 0),
    },
    {
      type: 'generator',
      id: 'paystub-2',
      output: 'paystub-2-filled.pdf',
      generate: () => generatePaystubForm(garciaHouseholdData, 1),
    },
    {
      type: 'generator',
      id: 'paystub-3',
      output: 'paystub-3-filled.pdf',
      generate: () => generatePaystubForm(garciaHouseholdData, 2),
    },
    {
      type: 'generator',
      id: 'ssa-letter',
      output: 'ssa-letter-filled.pdf',
      generate: () => generateSSALetterForm(garciaHouseholdData),
    },
  ];

  const ALL_FORMS: FormConfig[] = [...REDUCTO_FORMS, ...GENERATOR_FORMS];

  console.log('Starting PDF form generation...\n');
  console.log(`Total forms to generate: ${ALL_FORMS.length}`);
  console.log(`  - Reducto template forms: ${REDUCTO_FORMS.length}`);
  console.log(`  - jsPDF generator forms: ${GENERATOR_FORMS.length}\n`);

  // Ensure output directory exists
  const outputDir = path.join(projectRoot, 'public/forms/filled');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
    console.log(`Created output directory: ${outputDir}\n`);
  }

  let successCount = 0;
  let errorCount = 0;

  for (const form of ALL_FORMS) {
    console.log(`Processing: ${form.id}`);

    try {
      let pdfBlob: Blob;

      if (form.type === 'reducto') {
        // Reducto template-based form
        console.log(`  Type: Reducto template`);
        console.log(`  Template: ${form.template}`);

        // Read template PDF
        const templatePath = path.join(projectRoot, 'public/forms', form.template);

        if (!fs.existsSync(templatePath)) {
          throw new Error(`Template not found: ${templatePath}`);
        }

        const templateBuffer = fs.readFileSync(templatePath);
        console.log(`  Template size: ${(templateBuffer.length / 1024).toFixed(1)} KB`);

        // Upload to Reducto
        console.log('  Uploading to Reducto...');
        const documentUrl = await uploadDocument(new Blob([templateBuffer], { type: 'application/pdf' }));
        console.log(`  Uploaded: ${documentUrl}`);

        // Generate instructions
        const instructions = form.getInstructions();
        console.log(`  Instructions length: ${instructions.length} characters`);

        // Edit document
        console.log('  Filling form with Reducto...');
        pdfBlob = await editDocument(documentUrl, instructions);
        console.log('  Form filled successfully');
      } else {
        // jsPDF generator-based form
        console.log(`  Type: jsPDF generator`);
        console.log('  Generating form...');
        pdfBlob = await form.generate();
        console.log('  Form generated successfully');
      }

      // Save filled PDF
      const outputPath = path.join(outputDir, form.output);
      const arrayBuffer = await pdfBlob.arrayBuffer();
      fs.writeFileSync(outputPath, Buffer.from(arrayBuffer));
      console.log(`  Saved: ${form.output} (${(arrayBuffer.byteLength / 1024).toFixed(1)} KB)`);

      successCount++;
      console.log(`  ✓ ${form.id} completed\n`);

    } catch (error) {
      errorCount++;
      console.error(`  ✗ Error processing ${form.id}:`, error instanceof Error ? error.message : error);
      console.log('');
    }
  }

  console.log('='.repeat(50));
  console.log(`Generation complete: ${successCount} succeeded, ${errorCount} failed`);
  console.log('');
  console.log('Generated files:');
  ALL_FORMS.forEach(form => {
    const outputPath = path.join(outputDir, form.output);
    const exists = fs.existsSync(outputPath);
    console.log(`  ${exists ? '✓' : '✗'} ${form.output}`);
  });

  if (errorCount > 0) {
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});

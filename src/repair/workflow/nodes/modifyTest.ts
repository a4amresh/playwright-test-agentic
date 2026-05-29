import { Project, SyntaxKind } from 'ts-morph';
import { writeFile } from '../../utils/index.js';
import { RepairState } from '../../types/index.js';

export async function modifyTest(state: RepairState): Promise<Partial<RepairState>> {
  if (!state.tempSpecPath) {
    throw new Error('No temp spec path available');
  }

  if (!state.repairedTestContent) {
    throw new Error('No repaired test content available');
  }

  const project = new Project({
    useInMemoryFileSystem: true,
  });
  const sourceFile = project.createSourceFile(`test-${state.specId}.spec.ts`, state.repairedTestContent, { overwrite: true });

  const testCalls = sourceFile.getDescendantsOfKind(SyntaxKind.CallExpression);
  
  for (const call of testCalls) {
    const expression = call.getExpression();
    if (expression.getText() === 'getByText' || expression.getText() === 'getByCss') {
      const args = call.getArguments();
      if (args.length > 0) {
        const argText = args[0].getText();
        
        if (expression.getText() === 'getByText') {
          const parent = call.getParent();
          if (parent) {
            const roleMatch = argText.match(/button|link|heading|textbox/i);
            if (roleMatch) {
              const role = roleMatch[0].toLowerCase();
              call.replaceWithText(`page.getByRole('${role}', { name: ${argText} })`);
            }
          }
        }
      }
    }

    if (expression.getText() === 'locator') {
      const args = call.getArguments();
      if (args.length > 0) {
        const argText = args[0].getText();
        
        if (argText.includes('.css') || argText.includes('#') || argText.includes('>')) {
          const textMatch = argText.match(/['"]([^'"]+)['"]/);
          if (textMatch) {
            call.replaceWithText(`page.getByText(${textMatch[0]})`);
          }
        }
      }
    }
  }

  sourceFile.formatText();
  const modifiedContent = sourceFile.getFullText();

  await writeFile(state.tempSpecPath, modifiedContent);

  return {
    repairedTestContent: modifiedContent,
    testContent: modifiedContent,
  };
}

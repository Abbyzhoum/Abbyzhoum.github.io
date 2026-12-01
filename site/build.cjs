// Build with a Node runtime that supports require(esm) (>=22.12): project-local first, then nvm, else system.
const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
const base=__dirname,root=path.resolve(base,'..');
const candidates=[
  path.join(base,'node_modules/node/bin/node'),
  path.join(os.homedir(),'.nvm/versions/node/v22.18.0/bin/node'),
];
const nodeBin=candidates.find(p=>fs.existsSync(p))||(process.platform==='win32'?'node.exe':'node');
cp.execFileSync(nodeBin,[path.join(base,'node_modules/hexo/bin/hexo'),'generate'],{cwd:base,stdio:'inherit'});
fs.cpSync(path.join(base,'public'),root,{recursive:true});
fs.writeFileSync(path.join(root,'.nojekyll'),'');

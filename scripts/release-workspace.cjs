const fs=require('node:fs');
const path=require('node:path');

// CLI boundary only. The hosted build and its isolated inputs have no Git checkout.
function maintained(dir=path.resolve(__dirname,'..'),cwd=process.cwd()){
  const git=fs.lstatSync(path.join(dir,'.git'),{throwIfNoEntry:false});
  if(!git?.isDirectory() || fs.realpathSync(dir)!==fs.realpathSync(cwd))
    throw Error('Development or isolated checkout. Run release and IndexNow commands only from the maintained workspace.');
}
module.exports=maintained;

---
title: 纯js读取csv文件, by DOM
date: '2018-11-30T14:48:51+08:00'
updated: '2018-11-30T14:48:51+08:00'
permalink: uncategorized/input-uploadAndread-File-by-FileReader/
tags:
  - js
  - input
---

<p>备注： input输入框当type为file时–&gt;导入文件，本地文件的导入与读取并展示出来，相当于像本地发送请求，我之前一直困惑于这种情况下是向本地发送请求，我用的是 $.getJSON(),却一直报错说我是跨域问题，后来我的小领导指出我的问题，说是这个阔以直接通过DOM直接获取内容并展示，这种方法很简便，所以分享….</p>
<h1 id="1-文件上传input-DOM获取文本并展示"><a href="#1-文件上传input-DOM获取文本并展示" class="headerlink" title="1.文件上传input DOM获取文本并展示"></a>1.文件上传input DOM获取文本并展示</h1><p>这段代码是监控input输入框的change事件，data就是你所上传文件的内容，但是要注意看FileReader文档，如果是json文件的话，可能会乱码哦！！！</p>
<pre><code>handleChange:function (e) {
      var that = this
      if(!e.target.files[0]){
        return
      }

      var rABS = typeof FileReader !== 'undefined' &amp;&amp; typeof FileReader.prototype !== 'undefined' &amp;&amp; typeof FileReader.prototype.readAsBinaryString !== 'undefined';  
      var reader=new FileReader();
      if(rABS){
        reader.readAsBinaryString(e.target.files[0]);//发起异步请求
      }else{
        reader.readAsArrayBuffer(e.target.files[0]);//发起异步请求
      }
  
  reader.onload = function(e) {
      var data = e.target.result;
     }
    }</code></pre>
<h1 id="2-把数组导出为-csv文件，并要求数据符合文件格式"><a href="#2-把数组导出为-csv文件，并要求数据符合文件格式" class="headerlink" title="2. 把数组导出为.csv文件，并要求数据符合文件格式"></a>2. 把数组导出为.csv文件，并要求数据符合文件格式</h1><p>数组的格式处理：<br></p><pre><code>var JSonToCSV = {
    /*
     * obj是一个对象，其中包含有：
     * ## data 是导出的具体数据
     * ## fileName 是导出时保存的文件名称 是string格式
     * ## showLabel 表示是否显示表头 默认显示 是布尔格式
     * ## columns 是表头对象，且title和key必须一一对应，包含有
          title:[], // 表头展示的文字
          key:[], // 获取数据的Key
          formatter: function() // 自定义设置当前数据的 传入(key, value)
     */
    setDataConver: function(obj) {
      var bw = this.browser();
      if(bw['ie'] &lt; 9) return; // IE9以下的
      var data = obj['data'],
          ShowLabel = typeof obj['showLabel'] === 'undefined' ? true : obj['showLabel'],
          fileName = (obj['fileName'] || 'UserExport') + '.csv',
          columns = obj['columns'] || {
              title: [],
              key: [],
              formatter: undefined
          };
      var ShowLabel = typeof ShowLabel === 'undefined' ? true : ShowLabel;
      var row = "", CSV = '', key;
      // 如果要现实表头文字
      if (ShowLabel) {
          // 如果有传入自定义的表头文字
          if (columns.title.length) {
              columns.title.map(function(n) {
                  row += n + ',';
              });
          } else {
              // 如果没有，就直接取数据第一条的对象的属性
              for (key in data[0]) row += key + ',';
          }
          row = row.slice(0, -1); // 删除最后一个,号，即a,b, =&gt; a,b
          CSV += row + '\r\n'; // 添加换行符号
      }
      // 具体的数据处理
      data.map(function(n) {
          row = '';
          // 如果存在自定义key值
          if (columns.key.length) {
              columns.key.map(function(m) {
                  row += '"' + (typeof columns.formatter === 'function' ? columns.formatter(m, n[m]) || n[m] : n[m]) + '",';
              });
          } else {
              for (key in n) {
                  row += '"' + (typeof columns.formatter === 'function' ? columns.formatter(key, n[key]) || n[key] : n[key]) + '",';
              }
          }
          row.slice(0, row.length - 1); // 删除最后一个,
          CSV += row + '\r\n'; // 添加换行符号
      });
      if(!CSV) return;
      this.SaveAs(fileName, CSV);
    },
    SaveAs: function(fileName, csvData) {
      var bw = this.browser();
      if(!bw['edge'] &amp;&amp; !bw['ie']) {
        var alink = document.createElement("a");
        alink.id = "linkDwnldLink";
        alink.href = this.getDownloadUrl(csvData);
        document.body.appendChild(alink);
        var linkDom = document.getElementById('linkDwnldLink');
        linkDom.setAttribute('download', fileName);
        linkDom.click();
        document.body.removeChild(linkDom);
      }
      else if(bw['ie'] &gt;= 10 || bw['edge'] == 'edge') {
        var _utf = "\uFEFF";
        var _csvData = new Blob([_utf + csvData], {
            type: 'text/csv'
        });
        window.navigator.msSaveBlob(_csvData, fileName);
      }
      else {
        var oWin = window.top.open("about:blank", "_blank");
        oWin.document.write('sep=,\r\n' + csvData);
        oWin.document.close();
        oWin.document.execCommand('SaveAs', true, fileName);
        oWin.close();
      }
    },
    getDownloadUrl: function(csvData) {
      var _utf = "\uFEFF"; // 为了使Excel以utf-8的编码模式，同时也是解决中文乱码的问题
      if (window.Blob &amp;&amp; window.URL &amp;&amp; window.URL.createObjectURL) {
          var csvData = new Blob([_utf + csvData], {
              type: 'text/csv'
          });
          return URL.createObjectURL(csvData);
      }
      // return 'data:attachment/csv;charset=utf-8,' + _utf + encodeURIComponent(csvData);
    },
    browser: function() {
      var Sys = {};
      var ua = navigator.userAgent.toLowerCase();
      var s;
      (s = ua.indexOf('edge') !== - 1 ? Sys.edge = 'edge' : ua.match(/rv:([\d.]+)\) like gecko/)) ? Sys.ie = s[1]:
          (s = ua.match(/msie ([\d.]+)/)) ? Sys.ie = s[1] :
          (s = ua.match(/firefox\/([\d.]+)/)) ? Sys.firefox = s[1] :
          (s = ua.match(/chrome\/([\d.]+)/)) ? Sys.chrome = s[1] :
          (s = ua.match(/opera.([\d.]+)/)) ? Sys.opera = s[1] :
          (s = ua.match(/version\/([\d.]+).*safari/)) ? Sys.safari = s[1] : 0;
      return Sys;
    }
  }</code></pre><p></p>
<p>下载操作，csv格式的数据是以 , 分隔的<br></p><pre><code>clickDownload(){
       JSonToCSV.setDataConver({
         data: this.result,
         fileName: '下载',
         columns: {
           title: ['手机号码','地区','号码类型','结果'],//csv表头
           key: ['mobile', 'area', 'numberType','status'],
           formatter: function(n, v) {
           if(n === 'status') {
             
           }
           if(v === undefined){
             return " ";
           }
           }
         }
       });
     }</code></pre><p></p>

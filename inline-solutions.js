/* Self-contained question/answer pairs for resources that previously had placeholders. */
(function (global) {
    'use strict';
    const incomplete = /\.{3}|…|\[(?:result|worked|example|illustration|details|explanation|step|sample|full|detailed|reference|table|list|complex|word|scientific|diagram|consequences?|summary|device|using|translation|grammar|application|\d+-\d+)/i;
    const referral = /(?:refer|see|consult|check)\s+(?:the\s+)?(?:textbook|text|concept notes|solution above)|explained above|we get the required answer|derive the answer step by step/i;
    const pair=(question,answer)=>({question,answer});
    function needsAnswers(questions,answers) {
        return !answers||questions.length!==answers.length||answers.some(a=>!String(a).trim()||incomplete.test(String(a))||referral.test(String(a)));
    }
    function shapePair(index,topic) {
        if(index>=5){
            const n=index-3;
            if(/sort/i.test(topic))return pair(`Sort ${n} circles and ${n+1} squares by shape. State the number in each group and the total.`,`Circle group: ${n}. Square group: ${n+1}. Total = ${n} + ${n+1} = ${2*n+1}. The sorting rule is shape, so there are 2 groups.`);
            if(/3d|sphere|cube|cylinder|cone/i.test(topic))return pair(`There are ${n} separate cubes. Count all their flat faces, treating each cube separately.`,`Each cube has 6 flat faces. For ${n} separate cubes, the total is ${n} × 6 = ${n*6} faces.`);
            return pair(`There are ${n} separate triangles. How many corners are there altogether?`,`Each triangle has 3 corners. Total corners = ${n} × 3 = ${n*3}. Count each triangle separately.`);
        }
        if(/3d|sphere|cube|cylinder|cone/i.test(topic)){
            const entries=[
                pair('How many flat faces does a cube have?','A cube has 6 flat faces. Each face is a square.'),
                pair('How many edges and vertices does a cube have?','A cube has 12 edges and 8 vertices. An edge joins two faces; a vertex is a corner.'),
                pair('Name the solid that has a curved surface and no flat face.','A sphere has one continuous curved surface and no flat faces.'),
                pair('How many flat circular faces does a cylinder have?','A cylinder has 2 flat circular faces, one at each end, joined by a curved surface.'),
                pair('How does a cone differ from a cylinder?','A cone has one flat circular base and a pointed vertex. A cylinder has two flat circular ends and no pointed vertex.')
            ];return entries[index%entries.length];
        }
        if(/sort/i.test(topic))return [
            pair('Sort these by shape: circle, square, circle, triangle, square.','Circles: 2. Squares: 2. Triangles: 1. Each group contains only one kind of shape.'),
            pair('A box has a red circle, blue circle, and red square. If you sort by shape, which two belong together?','The red circle and blue circle belong together. They have the same shape even though their colours differ.'),
            pair('Sort a small triangle, a large triangle, and a small square by shape.','Triangles: the small triangle and the large triangle. Squares: the small square. Size does not change the shape group.'),
            pair('There are 3 squares and 2 circles. How many shape groups are needed when sorting by shape?','2 groups: one for squares and one for circles. The number of objects is 5, but the number of shape types is 2.'),
            pair('Why should a circle not be placed in a group containing only triangles?','A triangle has 3 straight sides and 3 corners. A circle has a curved boundary and no corners, so it belongs in a different group.')
        ][index%5];
        return [
            pair('How many sides and corners does a triangle have?','A triangle has 3 straight sides and 3 corners. Count each side once as you go around its boundary.'),
            pair('Name the shape with 4 equal sides and 4 right angles.','A square. All four sides have the same length, and all four corners are right angles.'),
            pair('How many corners does a circle have?','A circle has 0 corners. Its boundary is a continuous curve.'),
            pair('A rectangle is 6 cm long and 3 cm wide. What is its perimeter?','Perimeter = 6 + 3 + 6 + 3 = 18 cm. A rectangle has two equal long sides and two equal short sides.'),
            pair('A square has side length 4 cm. Find its perimeter.','Perimeter = 4 × side = 4 × 4 = 16 cm. Add all four equal sides.')
        ][index%5];
    }
    function mathsPair(index,topic,chapter) {
        const key=topic.toLowerCase(),context=(topic+' '+chapter.title).toLowerCase();
        const a=index+3,b=index%4+2;
        if(/shape|sides and corners/.test(key)&&!/pattern|symmetr|perimeter|area/.test(key))return shapePair(index,topic);
        if(/add|subtract|taking away/.test(key)&&!/fraction|decimal|algebra|polynomial|matrix|matrices|integer|vector/.test(context)){
            if(/subtract|taking away/.test(key))return pair(`There are ${a+b} counters. ${b} are taken away. How many remain?`,`${a+b} − ${b} = ${a}. Start with ${a+b}, take away ${b}, and check: ${a} + ${b} = ${a+b}.`);
            return pair(`Add ${a} and ${b}. Show a check.`,`${a} + ${b} = ${a+b}. Check by subtracting: ${a+b} − ${b} = ${a}.`);
        }
        if(/^counting\s+\d/i.test(key)){
            const bounds=key.match(/(\d+)\s*(?:to|-)\s*(\d+)/),lower=bounds?Number(bounds[1]):1,upper=bounds?Number(bounds[2]):20;
            const n=Math.min(upper-1,lower+index%Math.max(1,upper-lower));
            return pair(`What number comes immediately after ${n}?`,`${n+1}. Counting forward by one means adding 1: ${n} + 1 = ${n+1}.`);
        }
        if(/multipli|tables/.test(key)&&!/fraction|decimal|integer|matrix|matrices|vector/.test(context))return pair(`There are ${b} equal groups with ${a} counters in each. How many counters are there?`,`${b} × ${a} = ${a*b}. Add ${a} a total of ${b} times: ${Array.from({length:b},()=>a).join(' + ')} = ${a*b}.`);
        if(/division|dividing/.test(key)&&!/polynomial|euclid|complex/.test(context))return pair(`Share ${a*b} counters equally among ${b} groups. How many are in each group?`,`${a*b} ÷ ${b} = ${a}. Check by multiplying: ${a} × ${b} = ${a*b}.`);
        if(/quadratic/.test(context)){
            const sum=a+b,product=a*b;
            return pair(`Solve x² − ${sum}x + ${product} = 0 by factorisation.`,`The two numbers ${a} and ${b} add to ${sum} and multiply to ${product}. So x² − ${sum}x + ${product} = (x − ${a})(x − ${b}). Set each factor to zero: x = ${a} or x = ${b}.`);
        }
        if(/linear equation|solving equations|simple equation/.test(context))return pair(`Solve ${b}x + ${a} = ${a+b*3}.`,`${b}x = ${a+b*3} − ${a} = ${b*3}. Divide both sides by ${b}: x = 3. Check: ${b} × 3 + ${a} = ${a+b*3}.`);
        if(/determinant/.test(key))return pair(`Find the determinant of the 2 × 2 matrix with rows (${a}, 1) and (2, ${b}).`,`For a 2 × 2 matrix, determinant = top-left × bottom-right − top-right × bottom-left. Here it is ${a} × ${b} − 1 × 2 = ${a*b-2}.`);
        if(/derivative|differentiab/.test(key))return pair(`Differentiate y = x^${b} with respect to x.`,`Using the power rule d(x^n)/dx = nx^(n−1), dy/dx = ${b}x^${b-1}.`);
        return null;
    }
    function recallPair(index,topic,chapter) {
        let facts=[...new Set((chapter.concepts||[]).filter(x=>typeof x==='string'&&x.trim()))];
        if(!facts.length)facts=[`This chapter is titled ${chapter.title}.`,`Its listed topic is ${topic}.`];
        const fact=facts[index%facts.length];
        const words=fact.match(/[\p{L}\p{M}][\p{L}\p{M}-]*/gu)||[];
        const useful=words.filter(w=>w.length>=4);
        const word=useful[(index+1)%Math.max(1,useful.length)]||words[0];
        if(index%3===0&&word){
            return pair(`Complete this supplied chapter note: “${fact.replace(word,'_____')}”`,`${word}. The completed note is: “${fact}”`);
        }
        if(index%3===1){
            const second=facts[(index+1)%facts.length];
            return pair(`Read these chapter notes: (1) “${fact}” (2) “${second}”. Write the two stated ideas as separate points.`,`1. ${fact}\n2. ${second}\nThese are the two ideas stated in the supplied notes. No extra claim is needed.`);
        }
        const split=Math.max(1,Math.floor(words.length/2));
        const parts=fact.split(/\s+/),cut=Math.min(split,parts.length-1);
        if(cut>0)return pair(`Put these two fragments in the order of a complete chapter note: A. “${parts.slice(cut).join(' ')}” B. “${parts.slice(0,cut).join(' ')}”`,`Order: B, then A. Complete statement: “${fact}”`);
        return pair(`Write the following chapter note accurately: “${fact}”`,fact);
    }
    function complete(resources,topic,chapter,key) {
        const isMath=/math|^imo/i.test(key);
        function replace(questionResource,answerResource,count,offset){
            if(!needsAnswers(questionResource.questions,answerResource.solutions))return;
            const pairs=Array.from({length:count},(_,i)=>isMath&&mathsPair(i+offset,topic,chapter)||recallPair(i+offset,topic,chapter));
            questionResource.questions=pairs.map(x=>x.question);
            answerResource.solutions=pairs.map(x=>x.answer);
            answerResource.answerLabel=isMath&&mathsPair(offset,topic,chapter)?'Worked solution':'Answer from the supplied notes';
        }
        replace(resources.practiceQuestions,resources.practiceSolutions,5,0);
        replace(resources.worksheet,resources.worksheetSolutions,10,5);
        return resources;
    }
    global.InlineSolutions={complete,needsAnswers};
    if(typeof module!=='undefined')module.exports=global.InlineSolutions;
})(typeof window!=='undefined'?window:globalThis);

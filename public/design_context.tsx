const assetPathPrefix = "./assets";
const imgCloseIcon = `${assetPathPrefix}/528d8.svg`;
const imgEllipse9 = `${assetPathPrefix}/de53f.svg`;
const imgEllipse8 = `${assetPathPrefix}/49910.svg`;
const imgTrophyIcon = `${assetPathPrefix}/3273d.svg`;
const imgSparkIcon = `${assetPathPrefix}/c0574.svg`;
const imgSparkIcon1 = `${assetPathPrefix}/f0fce.svg`;

export default function LevelComplete() {
  return (
    <div className="bg-[#faf7f2] content-stretch flex flex-col items-start relative size-full" data-node-id="2:12" data-name="level complete">
      <div className="flex-[1_0_0] min-h-px overflow-clip relative w-full" data-node-id="2:13" data-name="Level complete layout">
        <p className="[word-break:break-word] absolute font-['Inter:Semi_Bold'] font-semibold leading-[1.25] left-[24px] not-italic text-[#2f2048] text-[14px] top-[14px] whitespace-nowrap" data-node-id="2:565">
          9:41
        </p>
        <p className="[word-break:break-word] absolute font-['Inter:Bold'] font-bold leading-[1.25] left-[313px] not-italic text-[#2f2048] text-[14px] top-[14px] whitespace-pre" data-node-id="2:566">{`●  ▰`}</p>
        <div className="absolute bg-[#2f2048] h-[5px] left-[130px] rounded-[3px] top-[828px] w-[130px]" data-node-id="2:567" data-name="Home indicator" />
        <div className="absolute bg-white left-[24px] overflow-clip rounded-[13px] size-[38px] top-[58px]" data-node-id="2:568" data-name="Return to levels">
          <div className="absolute left-[8px] size-[22px] top-[8px]" data-node-id="2:569" data-name="close icon">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgCloseIcon} />
          </div>
        </div>
        <div className="absolute h-[63px] left-[24px] top-[128px] w-[73px]" data-node-id="19:113">
          <div className="absolute inset-[-63.49%_-54.79%]">
            <img alt="" className="block max-w-none size-full" src={imgEllipse9} />
          </div>
        </div>
        <div className="absolute h-[124px] left-[-68px] top-[168px] w-[122px]" data-node-id="19:112">
          <div className="absolute inset-[-32.26%_-32.79%]">
            <img alt="" className="block max-w-none size-full" src={imgEllipse8} />
          </div>
        </div>
        <div className="absolute bg-[#f9edd0] h-[34px] left-[284px] overflow-clip rounded-[17px] top-[60px] w-[82px]" data-node-id="2:571" data-name="Coin balance">
          <div className="absolute bg-[#f5ca61] left-[10px] rounded-[8px] size-[16px] top-[9px]" data-node-id="2:572" data-name="Coin" />
          <p className="[word-break:break-word] absolute font-['Inter:Bold'] font-bold leading-[1.25] left-[12px] not-italic text-[#75520d] text-[12px] top-[8px] whitespace-nowrap" data-node-id="2:573">
            ✦
          </p>
          <p className="[word-break:break-word] absolute font-['Inter:Bold'] font-bold leading-[1.25] left-[34px] not-italic text-[#2f2048] text-[14px] top-[8px] whitespace-nowrap" data-node-id="2:574">
            255
          </p>
        </div>
        <div className="absolute bg-[#f5ca61] left-[139px] overflow-clip rounded-[56px] size-[112px] top-[123px]" data-node-id="2:575" data-name="Achievement medallion">
          <div className="absolute left-[27px] size-[58px] top-[27px]" data-node-id="2:576" data-name="trophy icon">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgTrophyIcon} />
          </div>
        </div>
        <div className="absolute left-[95px] size-[22px] top-[137px]" data-node-id="2:578" data-name="spark icon">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgSparkIcon} />
        </div>
        <div className="absolute left-[282px] size-[18px] top-[211px]" data-node-id="2:580" data-name="spark icon">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgSparkIcon1} />
        </div>
        <p className="-translate-x-1/2 [word-break:break-word] absolute font-['Orbitron:ExtraBold'] font-extrabold leading-[1.25] left-[195px] text-[#2f2048] text-[32px] text-center top-[263px] w-[342px]" data-node-id="2:582">
          Curiosity wins.
        </p>
        <p className="-translate-x-1/2 [word-break:break-word] absolute font-['Inter:Regular'] font-normal leading-[1.25] left-[195px] not-italic text-[#756a82] text-[15px] text-center top-[309px] w-[342px]" data-node-id="2:583">
          Level 13 complete
        </p>
        <div className="absolute bg-[#eee7fa] h-[30px] left-[111px] overflow-clip rounded-[15px] top-[348px] w-[168px]" data-node-id="2:584" data-name="Personal best">
          <p className="-translate-x-1/2 [word-break:break-word] absolute font-['Inter:Bold'] font-bold leading-[1.25] left-[84px] not-italic text-[#6940c4] text-[12px] text-center top-[7px] w-[168px] whitespace-pre-wrap" data-node-id="2:585">{`✦  New personal best`}</p>
        </div>
        <div className="absolute bg-white h-[169px] left-[24px] overflow-clip rounded-[22px] top-[402px] w-[342px]" data-node-id="2:586" data-name="Level results">
          <p className="[word-break:break-word] absolute font-['Inter:Bold'] font-bold leading-[1.25] left-[20px] not-italic text-[#756a82] text-[10px] top-[19px] whitespace-nowrap" data-node-id="2:587">
            COMPLETION TIME
          </p>
          <p className="[word-break:break-word] absolute font-['Inter:Extra_Bold'] font-extrabold leading-[1.25] left-[20px] not-italic text-[#2f2048] text-[34px] top-[41px] whitespace-nowrap" data-node-id="2:588">
            01:36
          </p>
          <p className="[word-break:break-word] absolute font-['Inter:Bold'] font-bold leading-[1.25] left-[190px] not-italic text-[#28735b] text-[13px] top-[50px] whitespace-nowrap" data-node-id="2:589">
            12 seconds faster
          </p>
          <p className="[word-break:break-word] absolute font-['Inter:Regular'] font-normal leading-[1.25] left-[190px] not-italic text-[#756a82] text-[11px] top-[73px] whitespace-pre" data-node-id="2:590">{`Previous best  01:48`}</p>
          <div className="absolute bg-[#e6deea] h-px left-[20px] top-[102px] w-[302px]" data-node-id="2:591" data-name="Divider" />
          <p className="[word-break:break-word] absolute font-['Inter:Medium'] font-medium leading-[1.25] left-[20px] not-italic text-[#756a82] text-[12px] top-[118px] whitespace-nowrap" data-node-id="2:592">
            Level reward
          </p>
          <p className="[word-break:break-word] absolute font-['Inter:Bold'] font-bold leading-[1.25] left-[278px] not-italic text-[#2f2048] text-[14px] top-[117px] whitespace-nowrap" data-node-id="2:593">
            +10
          </p>
          <p className="[word-break:break-word] absolute font-['Inter:Medium'] font-medium leading-[1.25] left-[20px] not-italic text-[#756a82] text-[12px] top-[141px] whitespace-nowrap" data-node-id="2:594">
            Bonus word · ORBIT
          </p>
          <p className="[word-break:break-word] absolute font-['Inter:Bold'] font-bold leading-[1.25] left-[286px] not-italic text-[#6940c4] text-[14px] top-[140px] whitespace-nowrap" data-node-id="2:595">
            +5
          </p>
        </div>
        <div className="[word-break:break-word] absolute bg-[#f8ebcd] h-[61px] leading-[1.25] left-[24px] not-italic overflow-clip rounded-[18px] top-[588px] w-[342px]" data-node-id="2:596" data-name="Coins earned">
          <p className="absolute font-['Inter:Bold'] font-bold left-[18px] text-[#2f2048] text-[15px] top-[21px] whitespace-nowrap" data-node-id="2:597">
            Coins earned
          </p>
          <p className="absolute font-['Inter:Extra_Bold'] font-extrabold left-[246px] text-[#78551d] text-[23px] top-[17px] whitespace-pre" data-node-id="2:598">{`✦  +15`}</p>
        </div>
        <p className="[word-break:break-word] absolute font-['Inter:Bold'] font-bold leading-[1.25] left-[24px] not-italic text-[#6940c4] text-[12px] top-[674px] whitespace-nowrap" data-node-id="2:599">
          13 / 25 Easy levels complete
        </p>
        <p className="[word-break:break-word] absolute font-['Inter:Regular'] font-normal leading-[1.25] left-[24px] not-italic text-[#756a82] text-[12px] top-[696px] whitespace-nowrap" data-node-id="2:600">
          12 more to unlock Medium
        </p>
        <div className="absolute bg-[#eee7fa] h-[6px] left-[24px] rounded-[3px] top-[723px] w-[342px]" data-node-id="2:601" data-name="Unlock track" />
        <div className="absolute bg-[#6940c4] h-[6px] left-[24px] rounded-[3px] top-[723px] w-[178px]" data-node-id="2:602" data-name="Unlock progress" />
        <div className="absolute bg-[#eee7fa] h-[54px] left-[24px] overflow-clip rounded-[18px] top-[759px] w-[114px]" data-node-id="2:603" data-name="Replay">
          <p className="-translate-x-1/2 [word-break:break-word] absolute font-['Inter:Bold'] font-bold leading-[1.25] left-[57px] not-italic text-[#6940c4] text-[16px] text-center top-[16px] w-[114px]" data-node-id="2:604">
            Replay
          </p>
        </div>
        <div className="absolute bg-[#6940c4] h-[54px] left-[150px] overflow-clip rounded-[18px] top-[759px] w-[216px]" data-node-id="2:605" data-name="Next level  →">
          <p className="-translate-x-1/2 [word-break:break-word] absolute font-['Inter:Bold'] font-bold leading-[1.25] left-[108px] not-italic text-[16px] text-center text-white top-[16px] w-[216px] whitespace-pre-wrap" data-node-id="2:606">{`Next level  →`}</p>
        </div>
      </div>
    </div>
  );
}